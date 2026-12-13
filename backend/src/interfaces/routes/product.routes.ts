import { Router } from 'express';
import { z } from 'zod';
import { ProductService } from '../../application/services/ProductService';
import { MongoProductRepository } from '../../infrastructure/repositories/MongoProductRepository';
import { ProductController } from '../controllers/ProductController';
import { auth } from '../middleware/auth';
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
router.get('/vendor/me', auth, rbac('vendor'), productController.getMyListings);

// General product routes
router.post('/', auth, rbac('vendor'), validate(createProductSchema), productController.create);
router.get('/categories', productController.getCategories);
/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get products with advanced filtering
 *     description: Filter products by price range and vendor ID. Filters can also be combined.
 *     tags:
 *       - Products
 *     parameters:
 *       - in: query
 *         name: minPrice
 *         required: false
 *         schema:
 *           type: number
 *           minimum: 0
 *         description: Minimum product price (inclusive)
 *         example: 1000
 *       - in: query
 *         name: maxPrice
 *         required: false
 *         schema:
 *           type: number
 *           minimum: 0
 *         description: Maximum product price (inclusive)
 *         example: 5000
 *       - in: query
 *         name: vendorId
 *         required: false
 *         schema:
 *           type: string
 *           pattern: '^[a-fA-F0-9]{24}$'
 *         description: Filter products belonging to a specific vendor
 *         example: '6b047143194c515df99aab2d'
 *     responses:
 *       200:
 *         description: Products retrieved successfully
 *       400:
 *         description: Invalid price range or vendor ID
 *       500:
 *         description: Internal server error
 */
router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.put('/:id', auth, rbac('vendor'), validate(updateProductSchema), productController.update);
router.delete('/:id', auth, rbac('vendor'), productController.delete);
router.get('/vendor/me', authenticate, rbac('vendor'), productController.getMyListings);

// General product routes
router.post('/', authenticate, rbac('vendor'), validate(createProductSchema), productController.create);
router.get('/categories', productController.getCategories);
router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.put('/:id', authenticate, rbac('vendor'), validate(updateProductSchema), productController.update);
router.delete('/:id', authenticate, rbac('vendor'), productController.delete);

export default router;

