import { Router } from 'express';
import { adminStats, operatorStats } from './stats.controller.js';
import { verifyAdmin, verifyOperator, verifyToken } from '../../middlewares/auth.js';

const router = Router();

router.get('/operator/stats', verifyToken, verifyOperator, operatorStats);
router.get('/admin/stats', verifyToken, verifyAdmin, adminStats);

export default router;
