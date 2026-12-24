import Payment from './payment.model.js';
import Order from '../order/order.model.js';
import Batch from '../batch/batch.model.js';
import { validatePayment } from './payment.gateway.js';
import { TRANSACTION_STATUSES } from '../../utils/constants.js';

const toPayment = (order, extra) => ({
    orderId: order._id,
    batchId: order.batchId,
    tranId: order.tranId,
    amount: order.totalAmount,
    currency: 'BDT',
    buyerEmail: order.buyerEmail,
    operatorEmail: order.operatorEmail,
    cropName: order.cropName,
    ...extra,
});

const isMatchingPayment = (result, order) =>
    ['VALID', 'VALIDATED'].includes(result.status) &&
    result.tran_id === order.tranId &&
    Math.abs(Number(result.currency_amount ?? result.amount) - order.totalAmount) < 0.01 &&
    (result.currency_type ?? result.currency) === 'BDT';

const syncWithBatch = async (order) => {
    const batch = await Batch.findById(order.batchId).lean();
    if (batch?.status === 'cancelled') {
        await Order.updateOne({ _id: order._id }, { $set: { status: 'cancelled', paymentStatus: 'refund_pending' } });
    } else if (batch?.status === 'dispatched' || batch?.status === 'delivered') {
        await Order.updateOne({ _id: order._id }, { $set: { status: batch.status } });
    }
}

export const markUnsuccessful = async (tranId, status) => {
    const order = await Order.findOneAndUpdate(
        { tranId, status: 'pending', paymentStatus: 'unpaid' },
        { $set: { status: 'failed' } },
        { returnDocument: 'after' }
    );
    if (order) {
        await Payment.create(toPayment(order, { status }));
        return order;
    }
    return Order.findOne({ tranId });
}

export const confirmPayment = async (tranId, valId) => {
    const order = await Order.findOne({ tranId });
    if (!order) {
        return { outcome: 'fail' };
    }
    if (order.paymentStatus !== 'unpaid') {
        return { outcome: 'success', order };
    }

    const result = valId ? await validatePayment(valId) : {};
    if (!isMatchingPayment(result, order)) {
        await markUnsuccessful(tranId, 'FAILED');
        return { outcome: 'fail', order };
    }

    const claimed = await Order.findOneAndUpdate(
        { _id: order._id, paymentStatus: 'unpaid' },
        { $set: { paymentStatus: 'paid' } },
        { returnDocument: 'after' }
    );
    if (!claimed) {
        return { outcome: 'success', order };
    }

    const updated = await Batch.findOneAndUpdate(
        { _id: claimed.batchId, status: 'open', availableKg: { $gte: claimed.quantityKg } },
        { $inc: { availableKg: -claimed.quantityKg } },
        { returnDocument: 'after' }
    );

    await Order.updateOne(
        { _id: claimed._id },
        { $set: updated ? { status: 'confirmed' } : { status: 'cancelled', paymentStatus: 'refund_pending' } }
    );
    await Payment.create(toPayment(claimed, { status: 'VALID', valId, cardType: result.card_type }));

    if (updated) {
        await syncWithBatch(claimed);
    }
    return { outcome: 'success', order: claimed };
}

export const findMyPayments = async (buyerEmail) =>
    Payment.aggregate([
        { $match: { buyerEmail } },
        { $lookup: { from: 'orders', localField: 'orderId', foreignField: '_id', as: 'order' } },
        { $addFields: { batchTitle: { $first: '$order.batchTitle' } } },
        { $project: { order: 0 } },
        { $sort: { createdAt: -1 } },
    ]);

export const findAllPayments = async (status) => {
    const query = TRANSACTION_STATUSES.includes(status) ? { status } : {};
    const [payments, [revenue]] = await Promise.all([
        Payment.find(query).sort({ createdAt: -1 }).lean(),
        Payment.aggregate([{ $match: { status: 'VALID' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    return { payments, totalRevenue: revenue?.total ?? 0 };
}
