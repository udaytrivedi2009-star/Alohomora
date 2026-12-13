// Application service for handling authentication business logic

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { env } from '../../config/env';

export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository
  ) {}

  // User Registration
  async register(data: {
    name: string;
    email: string;
    password: string;
    role?: 'admin' | 'vendor' | 'customer';
  }) {
    const existingUser = await this.userRepository.findByEmail(
      data.email
    );

    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await this.userRepository.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role || 'customer',
    });

    // Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      env.JWT_SECRET,
      {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      }
    );

    return {
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  // User Login
  async login(email: string, password: string) {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      env.JWT_SECRET,
      {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      }
    );

    return {
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { SafeUser, UserRole } from '../../domain/entities/User';
import { AppError } from '../errors/AppError';
import { env } from '../../config/env';
import { verifyFirebaseIdToken } from '../../config/firebase';

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
  role?: 'customer' | 'vendor';
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: SafeUser;
  token: string;
}

export class AuthService {
  private readonly saltRounds = 10;

  constructor(private readonly userRepository: IUserRepository) {}

  private generateToken(userId: string, role: UserRole): string {
    const payload = {
      sub: userId,
      role,
    };
    const options: jwt.SignOptions = {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    };
    return jwt.sign(payload, env.JWT_SECRET, options);
  }

  async register(dto: RegisterDTO): Promise<AuthResponse> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const role: UserRole = dto.role ?? 'customer';

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new AppError(409, 'Email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.saltRounds);

    const user = await this.userRepository.create({
      name: dto.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
      authProvider: 'local',
    });

    const token = this.generateToken(user.id, user.role);

    return {
      user: user.toSafeObject(),
      token,
    };
  }

  async login(dto: LoginDTO): Promise<AuthResponse> {
    const normalizedEmail = dto.email.toLowerCase().trim();

    const user = await this.userRepository.findByEmail(normalizedEmail);
    if (!user || !user.passwordHash) {
      throw new AppError(401, 'Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid email or password');
    }

    const token = this.generateToken(user.id, user.role);

    return {
      user: user.toSafeObject(),
      token,
    };
  }

  async firebaseLogin(idToken: string): Promise<AuthResponse> {
    const decoded = await verifyFirebaseIdToken(idToken);

    if (!decoded.email) {
      throw new AppError(400, 'Email permission is required for social login');
    }

    const normalizedEmail = decoded.email.toLowerCase().trim();
    let user = await this.userRepository.findByFirebaseUid(decoded.uid);

    if (!user) {
      user = await this.userRepository.findByEmail(normalizedEmail);
    }

    if (user) {
      if (user.role !== 'customer') {
        throw new AppError(403, 'Social login is only supported for customer accounts');
      }

      if (!user.firebaseUid) {
        const linked = await this.userRepository.linkFirebaseAccount(user.id, decoded.uid);
        if (linked) {
          user = linked;
        }
      }
    } else {
      const displayName =
        typeof decoded.name === 'string' && decoded.name.trim().length > 0
          ? decoded.name.trim()
          : normalizedEmail.split('@')[0];

      user = await this.userRepository.create({
        name: displayName,
        email: normalizedEmail,
        role: 'customer',
        firebaseUid: decoded.uid,
        authProvider: 'firebase',
      });
    }

    const token = this.generateToken(user.id, user.role);

    return {
      token,
      user: user.toSafeObject(),
    };
  }

  async getMe(userId: string): Promise<SafeUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return user.toSafeObject();
  }
}
