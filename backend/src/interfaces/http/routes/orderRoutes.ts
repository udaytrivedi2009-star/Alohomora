import { Router } from 'express';
import { OrderService } from '../../../application/services/OrderService';
import { authenticate, AuthenticatedRequest, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';
import { placeOrderSchema, validateBody } from '../validators/schemas';

export function createOrderRouter(orderService: OrderService): Router {
  const router = Router();

  router.use(authenticate);

  router.post(
    '/',
    requireRole('customer'),
    validateBody(placeOrderSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const order = await orderService.placeOrder(req.user!.id, req.body);
      res.status(201).json({ success: true, data: order });
    })
  );

  router.get(
    '/my',
    requireRole('customer'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const orders = await orderService.getMyOrders(req.user!.id, page, limit);
      res.json({ success: true, data: orders });
    })
  );

  router.get(
    '/:id',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const order = await orderService.getOrderDetail(
        String(req.params.id),
        req.user!.id,
        req.user!.role
      );
      res.json({ success: true, data: order });
    })
  );

  router.patch(
    '/:id/cancel',
    requireRole('customer'),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const order = await orderService.cancelOrderByCustomer(String(req.params.id), req.user!.id);
      res.json({ success: true, data: order });
    })
  );

  return router;
}
