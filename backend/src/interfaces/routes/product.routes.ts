import { Router } from 'express';
import { z } from 'zod';
import { ProductService } from '../../application/services/ProductService';
import { MongoProductRepository } from '../../infrastructure/repositories/MongoProductRepository';
import { ProductController } from '../controllers/ProductController';
import { authenticate } from '../middleware/auth';
import { rbac } from '../middleware/rbac';
import { validate } from '../middleware/validate';

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required'),
  description: z.string().trim().min(1, 'Description is required'),
  price: z.number().min(0, 'Price must be greater than or equal to 0'),
  category: z.string().trim().min(1, 'Category is required'),
  stock: z.number().int().min(0, 'Stock must be greater than or equal to 0'),
  images: z.array(z.string()).optional(),
  status: z.enum(['active', 'draft', 'out_of_stock']).optional(),
});

export const updateProductSchema = z.object({
  name: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  price: z.number().min(0).optional(),
  category: z.string().trim().min(1).optional(),
  stock: z.number().int().min(0).optional(),
  images: z.array(z.string()).optional(),
  status: z.enum(['active', 'draft', 'out_of_stock']).optional(),
});

const productRepository = new MongoProductRepository();
const productService = new ProductService(productRepository);
const productController = new ProductController(productService);

const router = Router();

// Specific vendor routes
router.get('/vendor/me', authenticate, rbac('vendor'), productController.getMyListings);

// General product routes
router.post('/', authenticate, rbac('vendor'), validate(createProductSchema), productController.create);
router.get('/categories', productController.getCategories);
router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.put('/:id', authenticate, rbac('vendor'), validate(updateProductSchema), productController.update);
router.delete('/:id', authenticate, rbac('vendor'), productController.delete);

export default router;

