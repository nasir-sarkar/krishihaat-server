import mongoose from 'mongoose';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../../utils/constants.js';

const orderSchema = new mongoose.Schema(
    {
        batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
        batchTitle: String,
        cropName: String,
        image: String,
        harvestDate: Date,
        operatorEmail: { type: String, index: true },
        farmName: String,
        buyerName: String,
        buyerEmail: { type: String, index: true },
        buyerPhone: String,
        deliveryAddress: String,
        deliveryDistrict: String,
        quantityKg: Number,
        pricePerKg: Number,
        deliveryCharge: Number,
        totalAmount: Number,
        status: { type: String, enum: ORDER_STATUSES, default: 'pending' },
        paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'unpaid' },
        tranId: { type: String, unique: true },
        rating: { type: Number, min: 1, max: 5 },
        review: String,
        reviewedAt: Date,
    },
    { collection: 'orders', versionKey: false, timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model('Order', orderSchema);
