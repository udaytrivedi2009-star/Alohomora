import { NextFunction, Request, Response } from 'express';
import { z, ZodSchema } from 'zod';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(parsed.error);
    }
    req.body = parsed.data;
    next();
  };
}

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email(),
  password: z.string().min(6).max(100),
  role: z.enum(['customer', 'vendor']).optional().default('customer'),
  storeName: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(1000).optional(),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{7,20}$/, 'Invalid phone number').optional().or(z.literal('')),
  address: z.string().trim().max(300).optional(),
  logoUrl: z.string().trim().url().optional().or(z.literal('')),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const firebaseLoginSchema = z.object({
  idToken: z.string().trim().min(1, 'Firebase ID token is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(100),
});

export const vendorProfileUpdateSchema = z.object({
  storeName: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(1000).optional(),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{7,20}$/, 'Invalid phone number').optional().or(z.literal('')),
  address: z.string().trim().max(300).optional(),
  logoUrl: z.string().trim().url().optional().or(z.literal('')),
});

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  parentId: z.string().nullable().optional(),
});

export const categoryUpdateSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  parentId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

const productImageSchema = z.object({
  url: z.string().trim().url(),
  publicId: z.string().optional(),
});

export const productCreateSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(4000).optional(),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  images: z.array(productImageSchema).max(8).optional(),
  status: z.enum(['active', 'draft', 'archived']).optional(),
});

export const productUpdateSchema = productCreateSchema.partial();

export const cartAddSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).default(1),
});

export const cartUpdateQtySchema = z.object({
  quantity: z.number().int().min(0),
});

export const placeOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1),
      })
    )
    .optional(),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(7).max(20),
    line1: z.string().trim().min(3).max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().min(3).max(20),
    country: z.string().trim().min(2).max(80).default('India'),
  }),
  paymentMethod: z.enum(['card', 'upi', 'cod']).optional().default('card'),
});

export const mockPaymentSchema = z.object({
  orderId: z.string().min(1),
  method: z.enum(['card', 'upi', 'cod']),
  simulateOutcome: z.enum(['success', 'fail']).optional().default('success'),
});

export const updateItemStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']),
  note: z.string().trim().max(240).optional(),
});

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z.string().trim().max(2000).optional(),
});

export const userActiveSchema = z.object({
  isActive: z.boolean(),
});
