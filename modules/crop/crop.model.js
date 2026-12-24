import mongoose from 'mongoose';
import { CROP_CATEGORIES } from '../../utils/constants.js';

const cropSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true, trim: true },
        category: { type: String, required: true, enum: CROP_CATEGORIES },
        image: { type: String, required: true },
        season: { type: String, required: true },
        description: { type: String, required: true },
        isActive: { type: Boolean, default: true },
    },
    { collection: 'crops', versionKey: false, timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model('Crop', cropSchema);
