import { Router } from 'express';
import { ReviewService } from '../../../application/services/ReviewService';
import { authenticate, AuthenticatedRequest, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';

export function createReviewRouter(reviewService: ReviewService): Router {
  const router = Router();

  router.get(
    '/my',
    authenticate,
    requireRole('customer'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const reviews = await reviewService.listByCustomer(req.user!.id, page, limit);
      res.json({ success: true, data: reviews });
    })
  );

  router.delete(
    '/:id',
    authenticate,
    requireRole('customer', 'admin'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      await reviewService.deleteReview(String(req.params.id), req.user!.id, req.user!.role);
      res.json({ success: true, message: 'Review deleted' });
    })
  );

  return router;
}
