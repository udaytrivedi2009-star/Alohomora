import { Router } from 'express';
import { WishlistService } from '../../../application/services/WishlistService';
import { authenticate, AuthenticatedRequest, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';

export function createWishlistRouter(wishlistService: WishlistService): Router {
  const router = Router();

  router.use(authenticate, requireRole('customer'));

  router.get(
    '/',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const wishlist = await wishlistService.getWishlist(req.user!.id);
      res.json({ success: true, data: wishlist });
    })
  );

  router.post(
    '/:productId',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const wishlist = await wishlistService.addProduct(req.user!.id, String(req.params.productId));
      res.status(201).json({ success: true, data: wishlist });
    })
  );

  router.delete(
    '/:productId',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const wishlist = await wishlistService.removeProduct(req.user!.id, String(req.params.productId));
      res.json({ success: true, data: wishlist });
    })
  );

  router.delete(
    '/',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const wishlist = await wishlistService.clearWishlist(req.user!.id);
      res.json({ success: true, data: wishlist });
    })
  );

  return router;
}
