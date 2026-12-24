import Crop from './crop.model.js';
import Batch from '../batch/batch.model.js';
import { CROP_CATEGORIES } from '../../utils/constants.js';
import { ApiError, assertObjectId, cleanText } from '../../utils/helpers.js';

const toCropData = (body = {}) => {
    const data = {
        name: cleanText(body.name),
        category: cleanText(body.category),
        image: cleanText(body.image),
        season: cleanText(body.season),
        description: cleanText(body.description),
    };
    if (Object.values(data).some((value) => !value)) {
        throw new ApiError(400, 'All crop fields are required');
    }
    if (!CROP_CATEGORIES.includes(data.category)) {
        throw new ApiError(400, 'Choose a valid category');
    }
    return data;
}

export const findCrops = async (activeOnly) => {
    const query = activeOnly ? { isActive: true } : {};
    return Crop.find(query).sort({ name: 1 }).lean();
}

export const insertCrop = async (body) => Crop.create(toCropData(body));

export const changeCrop = async (id, body = {}) => {
    assertObjectId(id, 'Crop');
    const onlyStatus = typeof body.isActive === 'boolean' && body.name === undefined;
    const data = onlyStatus ? { isActive: body.isActive } : toCropData(body);
    const crop = await Crop.findByIdAndUpdate(id, { $set: data }, { returnDocument: 'after', runValidators: true });
    if (!crop) {
        throw new ApiError(404, 'Crop not found');
    }
    return crop;
}

export const removeCrop = async (id) => {
    assertObjectId(id, 'Crop');
    const used = await Batch.exists({ cropId: id });
    if (used) {
        throw new ApiError(400, 'This crop is used by a batch. Make it inactive instead.');
    }
    const result = await Crop.deleteOne({ _id: id });
    if (!result.deletedCount) {
        throw new ApiError(404, 'Crop not found');
    }
    return result;
}
