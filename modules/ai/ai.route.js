import { Router } from 'express';
import { chatWithAssistant } from './ai.controller.js';
import { verifyToken, verifyUser } from '../../middlewares/auth.js';

const router = Router();

router.post('/ai/assistant', verifyToken, verifyUser, chatWithAssistant);

export default router;
