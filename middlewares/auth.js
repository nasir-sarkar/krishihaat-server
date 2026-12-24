import { createRemoteJWKSet, jwtVerify } from 'jose';
import User from '../modules/user/user.model.js';

const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

const JWKS = createRemoteJWKSet(new URL(`${clientUrl}/api/auth/jwks`));

export const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        res.status(401).send({ message: 'Unauthorized' });
        return;
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
        res.status(401).send({ message: 'Unauthorized' });
        return;
    }

    try {
        const { payload } = await jwtVerify(token, JWKS, {
            issuer: clientUrl,
            audience: clientUrl,
        });
        req.user = { email: payload.email };
        next();
    } catch {
        res.status(401).send({ message: 'Unauthorized' });
    }
}

const verifyRole = (role) => async (req, res, next) => {
    const user = await User.findOne({ email: req.user.email }).lean();
    if (!user || (user.role || 'user') !== role) {
        res.status(403).send({ message: 'Forbidden' });
        return;
    }
    req.account = user;
    next();
}

export const verifyUser = verifyRole('user');

export const verifyOperator = verifyRole('operator');

export const verifyAdmin = verifyRole('admin');

export const verifyVerifiedOperator = (req, res, next) => {
    if (!req.account?.isVerified) {
        res.status(403).send({ message: 'Your account is waiting for admin verification' });
        return;
    }
    next();
}
