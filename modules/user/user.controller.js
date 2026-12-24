import { findUsers, setOperatorVerification } from './user.service.js';

export const getUsers = async (req, res) => {
    const result = await findUsers(req.query.role);
    res.send(result);
}

export const verifyOperatorAccount = async (req, res) => {
    const result = await setOperatorVerification(req.params.id, req.body?.isVerified);
    res.send(result);
}
