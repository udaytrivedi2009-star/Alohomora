import { Router } from 'express';
import { PaymentService } from '../../../application/services/PaymentService';
import { authenticate, AuthenticatedRequest, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';
import { mockPaymentSchema, validateBody } from '../validators/schemas';

export function createPaymentRouter(paymentService: PaymentService): Router {
  const router = Router();

  router.post(
    '/mock',
    authenticate,
    requireRole('customer'),
    validateBody(mockPaymentSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const result = await paymentService.processMockPayment(req.user!.id, req.body);
      res.status(result.success ? 200 : 402).json({
        success: result.success,
        message: result.message,
        data: result,
      });
    })
  );

  return router;
}
