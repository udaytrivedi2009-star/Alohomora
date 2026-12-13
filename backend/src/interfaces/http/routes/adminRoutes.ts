import { Router } from 'express';
import { AdminService } from '../../../application/services/AdminService';
import { CategoryService } from '../../../application/services/CategoryService';
import { OrderService } from '../../../application/services/OrderService';
import { VendorService } from '../../../application/services/VendorService';
import { VendorStatus } from '../../../domain/entities/VendorProfile';
import { authenticate, requireRole } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';
import {
  categoryCreateSchema,
  categoryUpdateSchema,
  updateOrderStatusSchema,
  userActiveSchema,
  validateBody,
} from '../validators/schemas';

export function createAdminRouter(
  adminService: AdminService,
  vendorService: VendorService,
  categoryService: CategoryService,
  orderService: OrderService
): Router {
  const router = Router();

  router.use(authenticate, requireRole('admin'));

  router.get(
    '/stats',
    asyncHandler(async (_req, res) => {
      const stats = await adminService.getDashboardStats();
      res.json({ success: true, data: stats });
    })
  );

  router.get(
    '/users',
    asyncHandler(async (req, res) => {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const result = await adminService.listUsers(page, limit);
      res.json({ success: true, data: result });
    })
  );

  router.patch(
    '/users/:id/status',
    validateBody(userActiveSchema),
    asyncHandler(async (req, res) => {
      const updated = await adminService.setUserActive(String(req.params.id), req.body.isActive);
      res.json({ success: true, data: updated });
    })
  );

  router.get(
    '/vendors',
    asyncHandler(async (req, res) => {
      const status = typeof req.query.status === 'string' && req.query.status ? (req.query.status as VendorStatus) : undefined;
      const vendors = await vendorService.listVendorsForAdmin(status);
      res.json({ success: true, data: vendors });
    })
  );

  router.patch(
    '/vendors/:userId/approve',
    asyncHandler(async (req, res) => {
      const vendor = await vendorService.approveVendor(String(req.params.userId));
      res.json({ success: true, data: vendor });
    })
  );

  router.patch(
    '/vendors/:userId/suspend',
    asyncHandler(async (req, res) => {
      const vendor = await vendorService.suspendVendor(String(req.params.userId));
      res.json({ success: true, data: vendor });
    })
  );

  router.post(
    '/categories',
    validateBody(categoryCreateSchema),
    asyncHandler(async (req, res) => {
      const category = await categoryService.create(req.body);
      res.status(201).json({ success: true, data: category });
    })
  );

  router.patch(
    '/categories/:id',
    validateBody(categoryUpdateSchema),
    asyncHandler(async (req, res) => {
      const category = await categoryService.update(String(req.params.id), req.body);
      res.json({ success: true, data: category });
    })
  );

  router.delete(
    '/categories/:id',
    asyncHandler(async (req, res) => {
      await categoryService.delete(String(req.params.id));
      res.json({ success: true, message: 'Category deleted' });
    })
  );

  router.get(
    '/orders',
    asyncHandler(async (req, res) => {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const orders = await orderService.listAllOrders(page, limit);
      res.json({ success: true, data: orders });
    })
  );

  router.patch(
    '/orders/:id/status',
    validateBody(updateOrderStatusSchema),
    asyncHandler(async (req, res) => {
      const order = await orderService.updateOrderStatusByAdmin(
        String(req.params.id),
        req.body.status,
        req.body.note
      );
      res.json({ success: true, data: order });
    })
  );

  return router;
}
