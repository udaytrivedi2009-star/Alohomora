import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { rbac } from '../middleware/rbac';

const router = Router();

router.get('/vendor-only', authenticate, rbac('vendor'), (_req: Request, res: Response) => {
  res.status(200).json({ message: 'Welcome to the vendor-only endpoint' });
});

router.get('/admin-only', authenticate, rbac('admin'), (_req: Request, res: Response) => {
  res.status(200).json({ message: 'Welcome to the admin-only endpoint' });
});

export default router;

