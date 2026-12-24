import Batch from './batch.model.js';
import Crop from '../crop/crop.model.js';
import Order from '../order/order.model.js';
import User from '../user/user.model.js';
import { BATCH_STATUSES, DISTRICTS } from '../../utils/constants.js';
import {
    ApiError,
    assertObjectId,
    cleanText,
    escapeRegex,
    isPositiveInteger,
    isPositiveNumber,
} from '../../utils/helpers.js';

const SORT_OPTIONS = {
    newest: { createdAt: -1 },
    'price-asc': { pricePerKg: 1, _id: 1 },
    'price-desc': { pricePerKg: -1, _id: 1 },
    'harvest-asc': { harvestDate: 1, _id: 1 },
};

const STATUS_RULES = {
    dispatched: { from: 'open', orderFrom: 'confirmed', orderUpdate: { status: 'dispatched' } },
    delivered: { from: 'dispatched', orderFrom: 'dispatched', orderUpdate: { status: 'delivered' } },
    cancelled: { from: 'open', orderFrom: 'confirmed', orderUpdate: { status: 'cancelled', paymentStatus: 'refund_pending' } },
};

const toHarvestDate = (value) => new Date(`${cleanText(value).slice(0, 10)}T23:59:59+06:00`);

const toBatchData = (body = {}) => {
    const data = {
        cropId: cleanText(body.cropId),
        title: cleanText(body.title),
        description: cleanText(body.description),
        image: cleanText(body.image),
        district: cleanText(body.district),
        harvestDate: toHarvestDate(body.harvestDate),
        totalKg: Number(body.totalKg),
        pricePerKg: Number(body.pricePerKg),
        minOrderKg: Number(body.minOrderKg),
        deliveryCharge: Number(body.deliveryCharge),
    };
    if (!data.cropId || !data.title || !data.description || !data.image) {
        throw new ApiError(400, 'Crop, title, description and image are required');
    }
    if (!DISTRICTS.includes(data.district)) {
        throw new ApiError(400, 'Choose a valid district');
    }
    if (Number.isNaN(data.harvestDate.getTime())) {
        throw new ApiError(400, 'Choose a harvest date');
    }
    if (!isPositiveInteger(data.totalKg) || !isPositiveInteger(data.minOrderKg)) {
        throw new ApiError(400, 'Total kg and minimum order must be positive whole numbers');
    }
    if (!isPositiveNumber(data.pricePerKg) || !isPositiveNumber(data.deliveryCharge)) {
        throw new ApiError(400, 'Price and delivery charge must be positive numbers');
    }
    if (data.minOrderKg > data.totalKg) {
        throw new ApiError(400, 'Minimum order cannot be more than total kg');
    }
    return data;
}

const getActiveCrop = async (cropId) => {
    assertObjectId(cropId, 'Crop');
    const crop = await Crop.findOne({ _id: cropId, isActive: true }).lean();
    if (!crop) {
        throw new ApiError(400, 'Choose an active crop');
    }
    return crop;
}

const getOwnedBatch = async (id, operatorEmail) => {
    assertObjectId(id, 'Batch');
    const batch = await Batch.findOne({ _id: id, operatorEmail }).lean();
    if (!batch) {
        throw new ApiError(404, 'Batch not found');
    }
    return batch;
}

export const attachFarmRatings = async (batches) => {
    const emails = [...new Set(batches.map((batch) => batch.operatorEmail))];
    const ratings = await Order.aggregate([
        { $match: { operatorEmail: { $in: emails }, rating: { $gte: 1 } } },
        { $group: { _id: '$operatorEmail', average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    const byEmail = new Map(ratings.map((item) => [item._id, item]));
    return batches.map((batch) => ({
        ...batch,
        farmRating: byEmail.get(batch.operatorEmail)?.average ?? 0,
        reviewCount: byEmail.get(batch.operatorEmail)?.count ?? 0,
    }));
}

export const findOpenBatches = async (params) => {
    const query = { status: 'open' };
    const search = cleanText(params.search);
    const category = cleanText(params.category);
    const district = cleanText(params.district);

    if (search) {
        const pattern = { $regex: escapeRegex(search), $options: 'i' };
        query.$or = [{ title: pattern }, { cropName: pattern }];
    }
    if (category) {
        query.category = category;
    }
    if (district) {
        query.district = district;
    }
    if (params.available === 'true') {
        query.availableKg = { $gt: 0 };
    }

    const sortBy = SORT_OPTIONS[params.sort] || SORT_OPTIONS.newest;
    const page = Math.max(1, Math.floor(Number(params.page)) || 1);
    const limit = Math.min(50, Math.max(1, Math.floor(Number(params.limit)) || 9));

    const [batches, total] = await Promise.all([
        Batch.find(query).sort(sortBy).skip((page - 1) * limit).limit(limit).lean(),
        Batch.countDocuments(query),
    ]);

    return {
        batches: await attachFarmRatings(batches),
        total,
        page,
        totalPages: Math.ceil(total / limit),
    };
}

export const findBatchById = async (id) => {
    assertObjectId(id, 'Batch');
    const batch = await Batch.findById(id).lean();
    if (!batch) {
        throw new ApiError(404, 'Batch not found');
    }
    const [operator, reviews, [rated]] = await Promise.all([
        User.findOne({ email: batch.operatorEmail }).lean(),
        Order.find({ operatorEmail: batch.operatorEmail, rating: { $gte: 1 } })
            .sort({ reviewedAt: -1 })
            .limit(4)
            .select('buyerName rating review reviewedAt cropName')
            .lean(),
        attachFarmRatings([batch]),
    ]);
    return { ...rated, operatorDistrict: operator?.district || batch.district, reviews };
}

export const findOperatorBatches = async (operatorEmail) =>
    Batch.aggregate([
        { $match: { operatorEmail } },
        {
            $lookup: {
                from: 'orders',
                let: { batchId: '$_id' },
                pipeline: [
                    { $match: { $expr: { $eq: ['$batchId', '$$batchId'] }, status: { $in: ['confirmed', 'dispatched', 'delivered'] } } },
                    { $count: 'total' },
                ],
                as: 'confirmed',
            },
        },
        { $addFields: { confirmedOrders: { $ifNull: [{ $first: '$confirmed.total' }, 0] } } },
        { $project: { confirmed: 0 } },
        { $sort: { createdAt: -1 } },
    ]);

export const findAllBatches = async (status) => {
    const query = BATCH_STATUSES.includes(status) ? { status } : {};
    return Batch.find(query).sort({ createdAt: -1 }).lean();
}

export const insertBatch = async (body, operator) => {
    const data = toBatchData(body);
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
    if (cleanText(body.harvestDate).slice(0, 10) <= today) {
        throw new ApiError(400, 'Harvest date must be in the future');
    }
    const crop = await getActiveCrop(data.cropId);
    return Batch.create({
        ...data,
        cropName: crop.name,
        category: crop.category,
        availableKg: data.totalKg,
        status: 'open',
        operatorName: operator.name,
        operatorEmail: operator.email,
        farmName: operator.farmName,
    });
}

export const changeBatch = async (id, body, operatorEmail) => {
    const batch = await getOwnedBatch(id, operatorEmail);
    if (batch.status !== 'open') {
        throw new ApiError(400, 'Only open batches can be edited');
    }
    const data = toBatchData(body);
    if (data.harvestDate.getTime() !== batch.harvestDate.getTime() && data.harvestDate <= new Date()) {
        throw new ApiError(400, 'Harvest date must be in the future');
    }
    if (data.cropId !== batch.cropId.toString()) {
        const crop = await getActiveCrop(data.cropId);
        data.cropName = crop.name;
        data.category = crop.category;
    }

    const { totalKg, cropId, ...rest } = data;
    const literals = Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, { $literal: value }]));
    const updated = await Batch.findOneAndUpdate(
        {
            _id: id,
            operatorEmail,
            status: 'open',
            $expr: { $lte: [{ $subtract: ['$totalKg', '$availableKg'] }, totalKg] },
        },
        [
            {
                $set: {
                    ...literals,
                    cropId: { $toObjectId: cropId },
                    availableKg: { $add: ['$availableKg', { $subtract: [totalKg, '$totalKg'] }] },
                    totalKg,
                },
            },
        ],
        { returnDocument: 'after', updatePipeline: true }
    );
    if (!updated) {
        const sold = batch.totalKg - batch.availableKg;
        throw new ApiError(400, `Total kg cannot be lower than the ${sold} kg already sold`);
    }
    return updated;
}

export const removeBatch = async (id, operatorEmail) => {
    await getOwnedBatch(id, operatorEmail);
    const confirmed = await Order.exists({ batchId: id, status: { $in: ['confirmed', 'dispatched', 'delivered'] } });
    if (confirmed) {
        throw new ApiError(400, 'This batch has confirmed orders and cannot be deleted');
    }
    const refundDue = await Order.exists({ batchId: id, paymentStatus: 'refund_pending' });
    if (refundDue) {
        throw new ApiError(400, 'This batch has pending refunds and cannot be deleted');
    }
    return Batch.deleteOne({ _id: id, operatorEmail });
}

export const changeBatchStatus = async (id, status, operatorEmail) => {
    const batch = await getOwnedBatch(id, operatorEmail);
    const rule = Object.hasOwn(STATUS_RULES, status) ? STATUS_RULES[status] : null;
    if (!rule || batch.status !== rule.from) {
        throw new ApiError(400, `A ${batch.status} batch cannot be changed to ${status}`);
    }
    const updated = await Batch.findOneAndUpdate(
        { _id: id, operatorEmail, status: rule.from },
        { $set: { status } },
        { returnDocument: 'after' }
    );
    if (!updated) {
        throw new ApiError(409, 'This batch was just updated. Reload and try again.');
    }
    const result = await Order.updateMany({ batchId: id, status: rule.orderFrom }, { $set: rule.orderUpdate });
    return { batch: updated, updatedOrders: result.modifiedCount };
}

export const findBatchOrders = async (id, operatorEmail) => {
    const batch = await getOwnedBatch(id, operatorEmail);
    const orders = await Order.find({ batchId: id, paymentStatus: { $ne: 'unpaid' } }).sort({ createdAt: -1 }).lean();
    const [revenue] = await Order.aggregate([
        { $match: { batchId: batch._id } },
        { $lookup: { from: 'payments', localField: '_id', foreignField: 'orderId', as: 'payments' } },
        { $unwind: '$payments' },
        { $match: { 'payments.status': 'VALID' } },
        { $group: { _id: null, total: { $sum: '$payments.amount' } } },
    ]);
    return {
        batch,
        orders,
        summary: {
            totalOrders: orders.length,
            totalKgSold: batch.totalKg - batch.availableKg,
            kgLeft: batch.availableKg,
            revenue: revenue?.total ?? 0,
        },
    };
}
