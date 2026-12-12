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
