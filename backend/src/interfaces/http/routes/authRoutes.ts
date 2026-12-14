import { Router } from 'express';
import { AuthService } from '../../../application/services/AuthService';
import { authenticate, AuthenticatedRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../middleware/errorHandler';
import { changePasswordSchema, firebaseLoginSchema, loginSchema, registerSchema, updateProfileSchema, validateBody } from '../validators/schemas';

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();

  router.post(
    '/register',
    validateBody(registerSchema),
    asyncHandler(async (req, res) => {
      const result = await authService.register(req.body);
      res.status(201).json({ success: true, data: result });
    })
  );

  router.post(
    '/login',
    validateBody(loginSchema),
    asyncHandler(async (req, res) => {
      const result = await authService.login(req.body.email, req.body.password);
      res.json({ success: true, data: result });
    })
  );

  router.post(
    '/firebase',
    validateBody(firebaseLoginSchema),
    asyncHandler(async (req, res) => {
      const result = await authService.firebaseLogin(req.body.idToken);
      res.json({ success: true, data: result });
    })
  );

  router.get(
    '/me',
    authenticate,
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const profile = await authService.getProfile(req.user!.id);
      res.json({ success: true, data: profile });
    })
  );

  router.patch(
    '/me',
    authenticate,
    validateBody(updateProfileSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const updated = await authService.updateProfile(req.user!.id, req.body);
      res.json({ success: true, data: updated });
    })
  );

  router.patch(
    '/password',
    authenticate,
    validateBody(changePasswordSchema),
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      await authService.changePassword(req.user!.id, req.body.currentPassword, req.body.newPassword);
      res.json({ success: true, message: 'Password updated successfully' });
    })
  );

  return router;
}
