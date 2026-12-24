import { Router } from 'express';
import {
    getAdminPayments,
    getMyPayments,
    paymentCancel,
    paymentFail,
    paymentSuccess,
} from './payment.controller.js';
import { verifyAdmin, verifyToken, verifyUser } from '../../middlewares/auth.js';

const router = Router();

router.post('/payment/success', paymentSuccess);
router.post('/payment/fail', paymentFail);
router.post('/payment/cancel', paymentCancel);
router.get('/payments/my', verifyToken, verifyUser, getMyPayments);
router.get('/admin/payments', verifyToken, verifyAdmin, getAdminPayments);

export default router;
