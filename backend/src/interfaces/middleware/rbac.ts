// Middleware for role-based access control


import { Request, Response, NextFunction } from 'express';

type UserRole = 'admin' | 'vendor' | 'customer';

export const rbac = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        message: 'Authentication required',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        message: 'Forbidden: Insufficient permissions',
      });
      return;
    }

    next();
  };
};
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
