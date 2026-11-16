// Middleware for authenticating requests via JWT

import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../../config/env';

// Extend Express Request to include authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: 'admin' | 'vendor' | 'customer';
      };
    }
  }
}

// JWT Authentication Middleware
export const auth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      res.status(401).json({
        message: 'Authorization token missing',
      });
      return;
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      res.status(401).json({
        message: 'Authorization token missing',
      });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
      typeof decoded === 'string' ||
      !decoded.id ||
      !decoded.role ||
      !['admin', 'vendor', 'customer'].includes(decoded.role)
    ) {
      res.status(401).json({
        message: 'Invalid token payload',
      });
      return;
    }

    req.user = {
      id: String(decoded.id),
      role: decoded.role as 'admin' | 'vendor' | 'customer',
    };

    next();
  } catch (error) {
    res.status(401).json({
      message: 'Invalid or expired token',
    });
  }
};


