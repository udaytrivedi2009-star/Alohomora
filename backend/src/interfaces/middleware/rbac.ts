import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../../domain/entities/User';
import { AppError } from '../../application/errors/AppError';

export const rbac = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized: authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, 'Forbidden: insufficient permissions'));
    }

    next();
  };
};
