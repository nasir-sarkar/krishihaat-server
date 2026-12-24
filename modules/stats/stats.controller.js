import { getAdminStats, getOperatorStats } from './stats.service.js';

export const operatorStats = async (req, res) => {
    const result = await getOperatorStats(req.user.email);
    res.send(result);
}

export const adminStats = async (req, res) => {
    const result = await getAdminStats();
    res.send(result);
}
