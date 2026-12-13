// Controller for handling authentication HTTP requests


import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../application/services/AuthService';
import { IUserRepository } from '../../domain/repositories/IUserRepository';

export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userRepository: IUserRepository
  ) {}

  // 1. REGISTER USER
  register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { name, email, password, role } = req.body;

      if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string' ||
        password.length < 8
      ) {
        res.status(400).json({
          message: 'Valid name, email and password (min 8 characters) are required',
        });
        return;
      }

      if (role !== undefined &&
          !['customer', 'vendor'].includes(role)) {
        res.status(400).json({
          message: 'Invalid registration role',
        });
        return;
      }

      const result = await this.authService.register({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role: role || 'customer',
      });

import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../application/services/AuthService';
import { AppError } from '../../application/errors/AppError';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.register(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  // 2. LOGIN USER
  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string' ||
        !password
      ) {
        res.status(400).json({
          message: 'Email and password are required',
        });
        return;
      }

      const result = await this.authService.login(
        email.toLowerCase().trim(),
        password
      );

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.login(req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  // 3. GET LOGGED-IN USER PROFILE
  me = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          message: 'Unauthorized',
        });
        return;
      }

      const user = await this.userRepository.findById(userId);

      if (!user) {
        res.status(404).json({
          message: 'User not found',
        });
        return;
      }

      res.status(200).json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
  firebaseLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.firebaseLogin(req.body.idToken);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const user = await this.authService.getMe(req.user.id);
      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  };
}
