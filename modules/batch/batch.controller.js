import {
    changeBatch,
    changeBatchStatus,
    findAllBatches,
    findBatchById,
    findBatchOrders,
    findOpenBatches,
    findOperatorBatches,
    insertBatch,
    removeBatch,
} from './batch.service.js';

export const getBatches = async (req, res) => {
    const result = await findOpenBatches(req.query);
    res.send(result);
}

export const getBatch = async (req, res) => {
    const result = await findBatchById(req.params.id);
    res.send(result);
}

export const getMyBatches = async (req, res) => {
    const result = await findOperatorBatches(req.user.email);
    res.send(result);
}

export const getAdminBatches = async (req, res) => {
    const result = await findAllBatches(req.query.status);
    res.send(result);
}

export const createBatch = async (req, res) => {
    const result = await insertBatch(req.body || {}, req.account);
    res.status(201).send(result);
}

export const updateBatch = async (req, res) => {
    const result = await changeBatch(req.params.id, req.body || {}, req.user.email);
    res.send(result);
}

export const deleteBatch = async (req, res) => {
    const result = await removeBatch(req.params.id, req.user.email);
    res.send(result);
}

export const updateBatchStatus = async (req, res) => {
    const result = await changeBatchStatus(req.params.id, req.body?.status, req.user.email);
    res.send(result);
}

export const getBatchOrders = async (req, res) => {
    const result = await findBatchOrders(req.params.id, req.user.email);
    res.send(result);
}
