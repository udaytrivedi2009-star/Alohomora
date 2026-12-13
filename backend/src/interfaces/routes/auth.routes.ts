// Express router placeholder for authentication endpoints


import { Router } from 'express';

import { AuthController } from '../controllers/AuthController';
import { AuthService } from '../../application/services/AuthService';
import { MongoUserRepository } from '../../infrastructure/repositories/MongoUserRepository';
import { auth } from '../middleware/auth';

const router = Router();

// Dependency Injection
const userRepository = new MongoUserRepository();
const authService = new AuthService(userRepository);

const authController = new AuthController(
  authService,
  userRepository
);

// Register API
router.post('/register', authController.register);

// Login API
router.post('/login', authController.login);

// Protected User Profile API
router.get('/me', auth, authController.me);

export const authRoutes = router;

/**
 * @swagger
 * tags:
 *   - name: Authentication
 *     description: User authentication APIs
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Test Customer
 *               email:
 *                 type: string
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Test@12345
 *               role:
 *                 type: string
 *                 enum: [customer, vendor]
 *                 example: customer
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid registration details
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Test@12345
 *     responses:
 *       200:
 *         description: Login successful, JWT token returned
 *       401:
 *         description: Invalid credentials
 */

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get logged-in user profile
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *       401:
 *         description: Unauthorized
 */


import { Router } from 'express';
import { z } from 'zod';
import { AuthService } from '../../application/services/AuthService';
import { MongoUserRepository } from '../../infrastructure/repositories/MongoUserRepository';
import { AuthController } from '../controllers/AuthController';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name cannot be empty'),
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  role: z.enum(['customer', 'vendor']).default('customer'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const firebaseLoginSchema = z.object({
  idToken: z.string().trim().min(1, 'Firebase ID token is required'),
});

const userRepository = new MongoUserRepository();
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/firebase', validate(firebaseLoginSchema), authController.firebaseLogin);
router.get('/me', authenticate, authController.me);

export default router;
