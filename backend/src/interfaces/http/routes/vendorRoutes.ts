import { Router } from 'express';
import { OrderService } from '../../../application/services/OrderService';
import { ProductService } from '../../../application/services/ProductService';
import { VendorService } from '../../../application/services/VendorService';
import { authenticate, AuthenticatedRequest, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';
import {
  productCreateSchema,
  productUpdateSchema,
  updateItemStatusSchema,
  validateBody,
  vendorProfileUpdateSchema,
} from '../validators/schemas';

export function createPublicVendorRouter(vendorService: VendorService): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      const vendors = await vendorService.listPublicVendors();
      res.json({ success: true, data: vendors });
    })
  );

  return router;
}

export function createVendorRouter(
  vendorService: VendorService,
  productService: ProductService,
  orderService: OrderService
): Router {
  const router = Router();

  router.use(authenticate, requireRole('vendor'));

  router.get(
    '/dashboard',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const dashboard = await vendorService.getDashboardStats(req.user!.id);
      res.json({ success: true, data: dashboard });
    })
  );

  router.get(
    '/profile',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const profile = await vendorService.getMyProfile(req.user!.id);
      res.json({ success: true, data: profile });
    })
  );

  router.patch(
    '/profile',
    validateBody(vendorProfileUpdateSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const updated = await vendorService.updateMyProfile(req.user!.id, req.body);
      res.json({ success: true, data: updated });
    })
  );

  router.get(
    '/products',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const result = await productService.listVendorProducts(req.user!.id, page, limit);
      res.json({ success: true, data: result });
    })
  );

  router.post(
    '/products',
    validateBody(productCreateSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const product = await productService.createForVendor(req.user!.id, req.body);
      res.status(201).json({ success: true, data: product });
    })
  );

  router.patch(
    '/products/:id',
    validateBody(productUpdateSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const product = await productService.updateForVendor(
        String(req.params.id),
        req.user!.id,
        req.body
      );
      res.json({ success: true, data: product });
    })
  );

  router.delete(
    '/products/:id',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      await productService.deleteForVendor(String(req.params.id), req.user!.id);
      res.json({ success: true, message: 'Product deleted' });
    })
  );

  router.get(
    '/orders',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const result = await orderService.getVendorOrders(req.user!.id, page, limit);
      res.json({ success: true, data: result });
    })
  );

  router.patch(
    '/orders/:id/items/status',
    validateBody(updateItemStatusSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const updated = await orderService.updateVendorItemStatus(
        String(req.params.id),
        req.user!.id,
        req.body.status
      );
      res.json({ success: true, data: updated });
    })
  );

  return router;
}
