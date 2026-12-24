import { Router } from 'express';
import {
    createBatch,
    deleteBatch,
    getAdminBatches,
    getBatch,
    getBatchOrders,
    getBatches,
    getMyBatches,
    updateBatch,
    updateBatchStatus,
} from './batch.controller.js';
import { verifyAdmin, verifyOperator, verifyToken, verifyVerifiedOperator } from '../../middlewares/auth.js';

const router = Router();

router.get('/batches', getBatches);
router.get('/batches/:id', getBatch);
router.post('/batches', verifyToken, verifyOperator, verifyVerifiedOperator, createBatch);
router.patch('/batches/:id', verifyToken, verifyOperator, verifyVerifiedOperator, updateBatch);
router.delete('/batches/:id', verifyToken, verifyOperator, verifyVerifiedOperator, deleteBatch);
router.patch('/batches/:id/status', verifyToken, verifyOperator, verifyVerifiedOperator, updateBatchStatus);
router.get('/batches/:id/orders', verifyToken, verifyOperator, getBatchOrders);
router.get('/operator/batches', verifyToken, verifyOperator, getMyBatches);
router.get('/admin/batches', verifyToken, verifyAdmin, getAdminBatches);

export default router;
