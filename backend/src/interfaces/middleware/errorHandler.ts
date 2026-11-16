// Global error handling middleware

import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('Error:', err.message);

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

