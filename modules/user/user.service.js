import User from './user.model.js';
import { ROLES } from '../../utils/constants.js';
import { ApiError, assertObjectId } from '../../utils/helpers.js';

export const findUsers = async (role) => {
    const query = ROLES.includes(role) ? { role } : {};
    return User.find(query).sort({ createdAt: -1 }).lean();
}

export const setOperatorVerification = async (id, isVerified) => {
    assertObjectId(id, 'User');
    const user = await User.findOneAndUpdate(
        { _id: id, role: 'operator' },
        { $set: { isVerified: isVerified === true } },
        { returnDocument: 'after' }
    );
    if (!user) {
        throw new ApiError(404, 'Operator not found');
    }
    return user;
}
