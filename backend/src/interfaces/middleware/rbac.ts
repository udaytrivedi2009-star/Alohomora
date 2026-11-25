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

