import { randomBytes } from 'node:crypto';
import Order from './order.model.js';
import Batch from '../batch/batch.model.js';
import { startPayment } from '../payment/payment.gateway.js';
import { DISTRICTS, ORDER_STATUSES } from '../../utils/constants.js';
import { ApiError, assertObjectId, cleanText } from '../../utils/helpers.js';

export const placeOrder = async (body, buyer) => {
    assertObjectId(body.batchId, 'Batch');
    const batch = await Batch.findById(body.batchId).lean();
    if (!batch) {
        throw new ApiError(404, 'Batch not found');
    }
    if (batch.status !== 'open') {
        throw new ApiError(400, 'This batch is no longer open for orders');
    }
    if (batch.harvestDate < new Date()) {
        throw new ApiError(400, 'The harvest date for this batch has passed');
    }

    const quantityKg = Number(body.quantityKg);
    if (!Number.isInteger(quantityKg)) {
        throw new ApiError(400, 'Quantity must be a whole number of kg');
    }
    if (quantityKg < batch.minOrderKg) {
        throw new ApiError(400, `The minimum order is ${batch.minOrderKg} kg`);
    }
    if (quantityKg > batch.availableKg) {
        throw new ApiError(400, `Only ${batch.availableKg} kg is left in this batch`);
    }

    const buyerPhone = cleanText(body.buyerPhone);
    const deliveryAddress = cleanText(body.deliveryAddress);
    const deliveryDistrict = cleanText(body.deliveryDistrict);
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(buyerPhone)) {
        throw new ApiError(400, 'Enter a valid Bangladeshi mobile number');
    }
    if (!DISTRICTS.includes(deliveryDistrict)) {
        throw new ApiError(400, 'Choose a delivery district');
    }
    if (!deliveryAddress) {
        throw new ApiError(400, 'Enter a delivery address');
    }

    const totalAmount = Math.round((quantityKg * batch.pricePerKg + batch.deliveryCharge) * 100) / 100;

    const order = await Order.create({
        batchId: batch._id,
        batchTitle: batch.title,
        cropName: batch.cropName,
        image: batch.image,
        harvestDate: batch.harvestDate,
        operatorEmail: batch.operatorEmail,
        farmName: batch.farmName,
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        buyerPhone,
        deliveryAddress,
        deliveryDistrict,
        quantityKg,
        pricePerKg: batch.pricePerKg,
        deliveryCharge: batch.deliveryCharge,
        totalAmount,
        tranId: `KH${Date.now()}${randomBytes(4).toString('hex')}`,
    });

    try {
        const gatewayUrl = await startPayment(order);
        return { orderId: order._id, tranId: order.tranId, gatewayUrl };
    } catch (error) {
        await Order.deleteOne({ _id: order._id });
        throw error;
    }
}

export const findMyOrders = async (buyerEmail, params) => {
    const query = { buyerEmail };
    if (ORDER_STATUSES.includes(params.status)) {
        query.status = params.status;
    }
    if (params.tranId) {
        query.tranId = String(params.tranId);
    }
    return Order.find(query).sort({ createdAt: -1 }).lean();
}

export const getBuyerStats = async (buyerEmail) => {
    const [stats] = await Order.aggregate([
        { $match: { buyerEmail } },
        {
            $group: {
                _id: null,
                totalOrders: { $sum: 1 },
                activeOrders: { $sum: { $cond: [{ $in: ['$status', ['confirmed', 'dispatched']] }, 1, 0] } },
                totalKg: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$quantityKg', 0] } },
                totalSpent: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0] } },
            },
        },
        { $project: { _id: 0 } },
    ]);
    return stats || { totalOrders: 0, activeOrders: 0, totalKg: 0, totalSpent: 0 };
}

export const saveReview = async (id, body, buyerEmail) => {
    assertObjectId(id, 'Order');
    const rating = Number(body.rating);
    const review = cleanText(body.review);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new ApiError(400, 'Choose a rating from 1 to 5 stars');
    }
    if (!review || review.length > 300) {
        throw new ApiError(400, 'Write a review of up to 300 characters');
    }
    const order = await Order.findOneAndUpdate(
        { _id: id, buyerEmail, status: 'delivered', rating: null },
        { $set: { rating, review, reviewedAt: new Date() } },
        { returnDocument: 'after' }
    );
    if (!order) {
        throw new ApiError(400, 'You can review a delivered order only once');
    }
    return order;
}
