
import { Router } from 'express';
import { auth } from '../middleware/auth';
import { processPayment } from '../controllers/PaymentController';

const router = Router();

router.post('/process', auth, processPayment);

export default router;
