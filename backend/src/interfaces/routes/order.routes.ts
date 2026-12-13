import { Router } from 'express';
import { z } from 'zod';
import { OrderService } from '../../application/services/OrderService';
import { MongoOrderRepository } from '../../infrastructure/repositories/MongoOrderRepository';
import { MongoProductRepository } from '../../infrastructure/repositories/MongoProductRepository';
import { OrderController } from '../controllers/OrderController';
import { authenticate } from '../middleware/auth';
import { rbac } from '../middleware/rbac';
import { validate } from '../middleware/validate';

export const placeOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1, 'Product ID is required'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1'),
      })
    )
    .min(1, 'Order must contain at least one item'),
  shippingAddress: z.string().trim().min(1, 'Shipping address is required'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
});

const orderRepository = new MongoOrderRepository();
const productRepository = new MongoProductRepository();
const orderService = new OrderService(orderRepository, productRepository);
const orderController = new OrderController(orderService);

const router = Router();

// Customer & vendor specific routes (must be defined before /:id)
router.get('/my-orders', authenticate, rbac('customer'), orderController.getMyOrders);
router.get('/vendor/me', authenticate, rbac('vendor'), orderController.getVendorOrders);

// Checkout / listing / single order / vendor status update
router.post('/', authenticate, rbac('customer'), validate(placeOrderSchema), orderController.placeOrder);
router.get('/', authenticate, rbac('admin'), orderController.getAllOrders);
router.get('/:id', authenticate, orderController.getById);
router.patch(
  '/:id/status',
  authenticate,
  rbac('vendor'),
  validate(updateOrderStatusSchema),
  orderController.updateStatus
);

export default router;

