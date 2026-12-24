import mongoose from 'mongoose';

export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export const assertObjectId = (id, label = 'Record') => {
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(404, `${label} not found`);
    }
};

export const cleanText = (value) => (typeof value === 'string' ? value.trim() : '');

export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const isPositiveNumber = (value) => Number.isFinite(value) && value > 0;

export const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;
