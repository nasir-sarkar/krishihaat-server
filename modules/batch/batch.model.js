import mongoose from 'mongoose';
import { BATCH_STATUSES } from '../../utils/constants.js';

const batchSchema = new mongoose.Schema(
    {
        cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
        cropName: String,
        category: String,
        title: { type: String, required: true },
        description: { type: String, required: true },
        image: { type: String, required: true },
        district: { type: String, required: true },
        harvestDate: { type: Date, required: true },
        totalKg: { type: Number, required: true },
        availableKg: { type: Number, required: true, min: 0 },
        pricePerKg: { type: Number, required: true },
        minOrderKg: { type: Number, required: true },
        deliveryCharge: { type: Number, required: true },
        status: { type: String, enum: BATCH_STATUSES, default: 'open' },
        operatorName: String,
        operatorEmail: { type: String, index: true },
        farmName: String,
    },
    { collection: 'batches', versionKey: false, timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model('Batch', batchSchema);
