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

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { UserRole } from '../../domain/entities/User';
import { AppError } from '../../application/errors/AppError';

export interface AuthUser {
  id: string;
  role: UserRole;
}

interface JwtCustomPayload extends jwt.JwtPayload {
  sub: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'Authentication token required'));
  }

  const token = authHeader.substring(7).trim();
  if (!token) {
    return next(new AppError(401, 'Authentication token required'));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded !== 'object' || decoded === null || !decoded.sub || !decoded.role) {
      return next(new AppError(401, 'Invalid authentication token'));
    }

    const payload = decoded as JwtCustomPayload;
    req.user = {
      id: payload.sub,
      role: payload.role,
    };
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return next(new AppError(401, 'Authentication token expired'));
    }
    return next(new AppError(401, 'Invalid authentication token'));
  }
};
