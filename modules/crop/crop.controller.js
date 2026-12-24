import { changeCrop, findCrops, insertCrop, removeCrop } from './crop.service.js';

export const getCrops = async (req, res) => {
    const result = await findCrops(req.query.active === 'true');
    res.send(result);
}

export const createCrop = async (req, res) => {
    const result = await insertCrop(req.body);
    res.status(201).send(result);
}

export const updateCrop = async (req, res) => {
    const result = await changeCrop(req.params.id, req.body);
    res.send(result);
}

export const deleteCrop = async (req, res) => {
    const result = await removeCrop(req.params.id);
    res.send(result);
}
