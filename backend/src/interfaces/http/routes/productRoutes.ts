import { Router } from 'express';
import { ProductService } from '../../../application/services/ProductService';
import { ReviewService } from '../../../application/services/ReviewService';
import { ProductSort } from '../../../domain/repositories/IProductRepository';
import { authenticate, AuthenticatedRequest, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';
import { createReviewSchema, validateBody } from '../validators/schemas';

export function createProductRouter(
  productService: ProductService,
  reviewService: ReviewService
): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const { q, categoryId, vendorId, minPrice, maxPrice, sort, page, limit } = req.query;
      const result = await productService.searchPublic({
        q: typeof q === 'string' ? q : undefined,
        categoryId: typeof categoryId === 'string' && categoryId ? categoryId : undefined,
        vendorId: typeof vendorId === 'string' && vendorId ? vendorId : undefined,
        minPrice: minPrice !== undefined && minPrice !== '' ? Number(minPrice) : undefined,
        maxPrice: maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : undefined,
        sort: (typeof sort === 'string' ? sort : undefined) as ProductSort | undefined,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });
      res.json({ success: true, data: result });
    })
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const product = await productService.getPublicById(String(req.params.id));
      res.json({ success: true, data: product });
    })
  );

  router.get(
    '/:id/reviews',
    asyncHandler(async (req, res) => {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const reviews = await reviewService.listByProduct(String(req.params.id), page, limit);
      res.json({ success: true, data: reviews });
    })
  );

  router.post(
    '/:id/reviews',
    authenticate,
    requireRole('customer'),
    validateBody(createReviewSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const review = await reviewService.createReview(req.user!.id, String(req.params.id), req.body);
      res.status(201).json({ success: true, data: review });
    })
  );

  return router;
}
