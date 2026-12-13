import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../application/errors/AppError';

export const errorHandler = (
  err: Error,
import { ZodError } from 'zod';
import { AppError } from '../../application/errors/AppError';

export const errorHandler = (
  err: unknown,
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
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const readableMessage = err.issues
      .map((issue) => {
        const field = issue.path.join('.') || 'body';
        return `${field}: ${issue.message}`;
      })
      .join(', ');

    res.status(400).json({ error: readableMessage });
    return;
  }

  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'Internal server error' });
};
