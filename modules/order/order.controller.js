import { findMyOrders, getBuyerStats, placeOrder, saveReview } from './order.service.js';

export const createOrder = async (req, res) => {
    const result = await placeOrder(req.body || {}, req.account);
    res.status(201).send(result);
}

export const getMyOrders = async (req, res) => {
    const result = await findMyOrders(req.user.email, req.query);
    res.send(result);
}

export const getMyOrderStats = async (req, res) => {
    const result = await getBuyerStats(req.user.email);
    res.send(result);
}

export const reviewOrder = async (req, res) => {
    const result = await saveReview(req.params.id, req.body || {}, req.user.email);
    res.send(result);
}
