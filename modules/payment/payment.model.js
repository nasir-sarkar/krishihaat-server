import mongoose from 'mongoose';
import { TRANSACTION_STATUSES } from '../../utils/constants.js';

const paymentSchema = new mongoose.Schema(
    {
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
        batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
        tranId: { type: String, required: true, index: true },
        valId: String,
        amount: Number,
        currency: { type: String, default: 'BDT' },
        status: { type: String, enum: TRANSACTION_STATUSES, required: true },
        cardType: String,
        buyerEmail: String,
        operatorEmail: String,
        cropName: String,
    },
    { collection: 'payments', versionKey: false, timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model('Payment', paymentSchema);
