import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../application/errors/AppError';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('Error:', err.message);

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      message: err.message,
    });
    return;
  }

  if (err.message === 'User already exists with this email') {
    res.status(409).json({ message: err.message });
    return;
  }

  if (err.message === 'Invalid email or password') {
    res.status(401).json({ message: err.message });
    return;
  }

  res.status(500).json({
    message: 'Internal server error',
  });
};
