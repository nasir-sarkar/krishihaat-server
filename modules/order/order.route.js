import { Router } from 'express';
import { createOrder, getMyOrderStats, getMyOrders, reviewOrder } from './order.controller.js';
import { verifyToken, verifyUser } from '../../middlewares/auth.js';

const router = Router();

router.post('/orders', verifyToken, verifyUser, createOrder);
router.get('/orders/my', verifyToken, verifyUser, getMyOrders);
router.get('/orders/my/stats', verifyToken, verifyUser, getMyOrderStats);
router.post('/orders/:id/review', verifyToken, verifyUser, reviewOrder);

export default router;
