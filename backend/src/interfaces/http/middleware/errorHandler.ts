import { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../../application/errors/AppError';
import { env } from '../../../config/env';

export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  const anyErr = err as any;

  // Mongoose invalid ObjectId
  if (anyErr?.name === 'CastError') {
    res.status(400).json({
      success: false,
      message: `Invalid ${anyErr.path || 'identifier'}: ${anyErr.value}`,
    });
    return;
  }

  // Mongoose duplicate key error
  if (anyErr?.code === 11000) {
    const field = Object.keys(anyErr.keyPattern || {})[0] || 'field';
    res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}`,
    });
    return;
  }

  // Mongoose validation error
  if (anyErr?.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      message: anyErr.message || 'Validation error',
    });
    return;
  }

  if (env.nodeEnv !== 'test') {
    console.error('[error]', err);
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
}
