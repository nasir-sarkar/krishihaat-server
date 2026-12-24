import Batch from '../batch/batch.model.js';
import Payment from '../payment/payment.model.js';
import User from '../user/user.model.js';

const validRevenue = async (match = {}) => {
    const [revenue] = await Payment.aggregate([
        { $match: { ...match, status: 'VALID' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return revenue?.total ?? 0;
}

export const getOperatorStats = async (operatorEmail) => {
    const [[batches], totalRevenue] = await Promise.all([
        Batch.aggregate([
            { $match: { operatorEmail } },
            {
                $group: {
                    _id: null,
                    totalBatches: { $sum: 1 },
                    openBatches: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
                    totalKgSold: {
                        $sum: {
                            $cond: [{ $eq: ['$status', 'cancelled'] }, 0, { $subtract: ['$totalKg', '$availableKg'] }],
                        },
                    },
                },
            },
        ]),
        validRevenue({ operatorEmail }),
    ]);
    return {
        totalBatches: batches?.totalBatches ?? 0,
        openBatches: batches?.openBatches ?? 0,
        totalKgSold: batches?.totalKgSold ?? 0,
        totalRevenue,
    };
}

export const getAdminStats = async () => {
    const [roles, [batches], totalRevenue, revenueByCategory] = await Promise.all([
        User.aggregate([
            {
                $group: {
                    _id: '$role',
                    count: { $sum: 1 },
                    pending: { $sum: { $cond: [{ $eq: ['$isVerified', true] }, 0, 1] } },
                },
            },
        ]),
        Batch.aggregate([{ $group: { _id: null, total: { $sum: 1 } } }]),
        validRevenue(),
        Payment.aggregate([
            { $match: { status: 'VALID' } },
            { $lookup: { from: 'batches', localField: 'batchId', foreignField: '_id', as: 'batch' } },
            { $group: { _id: { $ifNull: [{ $first: '$batch.category' }, 'Other'] }, revenue: { $sum: '$amount' } } },
            { $project: { _id: 0, category: '$_id', revenue: 1 } },
            { $sort: { revenue: -1 } },
        ]),
    ]);
    const operators = roles.find((role) => role._id === 'operator');
    return {
        totalUsers: roles.reduce((sum, role) => sum + role.count, 0),
        totalOperators: operators?.count ?? 0,
        pendingOperators: operators?.pending ?? 0,
        totalBatches: batches?.total ?? 0,
        totalRevenue,
        revenueByCategory,
    };
}
