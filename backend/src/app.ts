import cors from 'cors';
import express, { Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { AdminService } from './application/services/AdminService';
import { AuthService } from './application/services/AuthService';
import { CartService } from './application/services/CartService';
import { CategoryService } from './application/services/CategoryService';
import { OrderService } from './application/services/OrderService';
import { PaymentService } from './application/services/PaymentService';
import { ProductService } from './application/services/ProductService';
import { ReviewService } from './application/services/ReviewService';
import { VendorService } from './application/services/VendorService';
import { WishlistService } from './application/services/WishlistService';
import { ICartRepository } from './domain/repositories/ICartRepository';
import { ICategoryRepository } from './domain/repositories/ICategoryRepository';
import { IOrderRepository } from './domain/repositories/IOrderRepository';
import { IProductRepository } from './domain/repositories/IProductRepository';
import { IReviewRepository } from './domain/repositories/IReviewRepository';
import { IUserRepository } from './domain/repositories/IUserRepository';
import { IVendorProfileRepository } from './domain/repositories/IVendorProfileRepository';
import { IWishlistRepository } from './domain/repositories/IWishlistRepository';
import { openApiSpec } from './docs/openapi';
import {
  MongoCartRepository,
  MongoCategoryRepository,
  MongoOrderRepository,
  MongoProductRepository,
  MongoReviewRepository,
  MongoUserRepository,
  MongoVendorProfileRepository,
  MongoWishlistRepository,
} from './infrastructure/repositories';
import { errorHandler, notFoundHandler } from './interfaces/http/middleware/errorHandler';
import { createAdminRouter } from './interfaces/http/routes/adminRoutes';
import { createAuthRouter } from './interfaces/http/routes/authRoutes';
import { createCartRouter } from './interfaces/http/routes/cartRoutes';
import { createCategoryRouter } from './interfaces/http/routes/categoryRoutes';
import { createOrderRouter } from './interfaces/http/routes/orderRoutes';
import { createPaymentRouter } from './interfaces/http/routes/paymentRoutes';
import { createProductRouter } from './interfaces/http/routes/productRoutes';
import { createReviewRouter } from './interfaces/http/routes/reviewRoutes';
import { createPublicVendorRouter, createVendorRouter } from './interfaces/http/routes/vendorRoutes';
import { createWishlistRouter } from './interfaces/http/routes/wishlistRoutes';

export interface AppRepositories {
  users: IUserRepository;
  vendors: IVendorProfileRepository;
  categories: ICategoryRepository;
  products: IProductRepository;
  orders: IOrderRepository;
  reviews: IReviewRepository;
  carts: ICartRepository;
  wishlists: IWishlistRepository;
}

export function createApp(customRepos?: Partial<AppRepositories>): Express {
  const repos: AppRepositories = {
    users: customRepos?.users ?? new MongoUserRepository(),
    vendors: customRepos?.vendors ?? new MongoVendorProfileRepository(),
    categories: customRepos?.categories ?? new MongoCategoryRepository(),
    products: customRepos?.products ?? new MongoProductRepository(),
    orders: customRepos?.orders ?? new MongoOrderRepository(),
    reviews: customRepos?.reviews ?? new MongoReviewRepository(),
    carts: customRepos?.carts ?? new MongoCartRepository(),
    wishlists: customRepos?.wishlists ?? new MongoWishlistRepository(),
  };

  const authService = new AuthService(repos.users, repos.vendors);
  const vendorService = new VendorService(repos.vendors, repos.products, repos.orders, repos.users);
  const categoryService = new CategoryService(repos.categories);
  const productService = new ProductService(repos.products, repos.vendors, repos.categories);
  const cartService = new CartService(repos.carts, repos.products, repos.vendors);
  const wishlistService = new WishlistService(repos.wishlists, repos.products, repos.vendors);
  const orderService = new OrderService(repos.orders, repos.products, repos.carts, repos.vendors);
  const paymentService = new PaymentService(repos.orders);
  const reviewService = new ReviewService(repos.reviews, repos.products, repos.orders, repos.users);
  const adminService = new AdminService(repos.users, repos.vendors, repos.products, repos.orders);

  const allowedOrigins =
    env.corsOrigin === '*'
      ? true
      : env.corsOrigin
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean);

  const app = express();
  app.use(cors({ origin: allowedOrigins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'multivendor-ecommerce-api',
      timestamp: new Date().toISOString(),
    });
  });

  // Swagger / OpenAPI Documentation
  app.get('/api-docs.json', (_req, res) => res.json(openApiSpec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  // Core API Routes
  app.use('/api/auth', createAuthRouter(authService));
  app.use('/api/categories', createCategoryRouter(categoryService));
  app.use('/api/products', createProductRouter(productService, reviewService));
  app.use('/api/vendors', createPublicVendorRouter(vendorService));
  app.use('/api/cart', createCartRouter(cartService));
  app.use('/api/wishlist', createWishlistRouter(wishlistService));
  app.use('/api/orders', createOrderRouter(orderService));
  app.use('/api/payments', createPaymentRouter(paymentService));
  app.use('/api/reviews', createReviewRouter(reviewService));
  app.use('/api/vendor', createVendorRouter(vendorService, productService, orderService));
  app.use('/api/admin', createAdminRouter(adminService, vendorService, categoryService, orderService));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
