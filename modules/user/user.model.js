import mongoose from 'mongoose';
import { ROLES } from '../../utils/constants.js';

const userSchema = new mongoose.Schema(
    {
        name: String,
        email: String,
        emailVerified: Boolean,
        image: String,
        role: { type: String, enum: ROLES, default: 'user' },
        phone: String,
        district: String,
        address: String,
        farmName: String,
        isVerified: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
    },
    { collection: 'user', versionKey: false }
);

export default mongoose.model('User', userSchema);
