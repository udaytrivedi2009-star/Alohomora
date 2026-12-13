import { Router } from 'express';
import { CartService } from '../../../application/services/CartService';
import { authenticate, AuthenticatedRequest, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';
import { cartAddSchema, cartUpdateQtySchema, validateBody } from '../validators/schemas';

export function createCartRouter(cartService: CartService): Router {
  const router = Router();

  router.use(authenticate, requireRole('customer'));

  router.get(
    '/',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const cart = await cartService.getCart(req.user!.id);
      res.json({ success: true, data: cart });
    })
  );

  router.post(
    '/items',
    validateBody(cartAddSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const cart = await cartService.addItem(req.user!.id, req.body.productId, req.body.quantity);
      res.status(201).json({ success: true, data: cart });
    })
  );

  router.patch(
    '/items/:productId',
    validateBody(cartUpdateQtySchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const cart = await cartService.updateItemQty(
        req.user!.id,
        String(req.params.productId),
        req.body.quantity
      );
      res.json({ success: true, data: cart });
    })
  );

  router.delete(
    '/items/:productId',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const cart = await cartService.removeItem(req.user!.id, String(req.params.productId));
      res.json({ success: true, data: cart });
    })
  );

  router.delete(
    '/',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const cart = await cartService.clearCart(req.user!.id);
      res.json({ success: true, data: cart });
    })
  );

  return router;
}
