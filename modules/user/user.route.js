import { Router } from 'express';
import { getUsers, verifyOperatorAccount } from './user.controller.js';
import { verifyAdmin, verifyToken } from '../../middlewares/auth.js';

const router = Router();

router.get('/admin/users', verifyToken, verifyAdmin, getUsers);
router.patch('/admin/users/:id/verify', verifyToken, verifyAdmin, verifyOperatorAccount);

export default router;
