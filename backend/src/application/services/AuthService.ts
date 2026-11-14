import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { SafeUser, UserRole } from '../../domain/entities/User';
import { AppError } from '../errors/AppError';
import { env } from '../../config/env';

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
    if (!user) {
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

  async getMe(userId: string): Promise<SafeUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return user.toSafeObject();
  }
}
