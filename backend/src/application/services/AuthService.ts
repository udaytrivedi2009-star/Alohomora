import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { verifyFirebaseIdToken } from '../../config/firebase';
import { User, UserRecord } from '../../domain/entities/User';
import { VendorProfileRecord } from '../../domain/entities/VendorProfile';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { IVendorProfileRepository } from '../../domain/repositories/IVendorProfileRepository';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError, UnauthorizedError } from '../errors/AppError';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: 'customer' | 'vendor';
  storeName?: string;
  description?: string;
  phone?: string;
  address?: string;
  logoUrl?: string;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: 'admin' | 'vendor' | 'customer';
}

export class AuthService {
  constructor(
    private readonly users: IUserRepository,
    private readonly vendors: IVendorProfileRepository
  ) {}

  private signToken(user: UserRecord): string {
    const payload: AuthTokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] });
  }

  private sanitizeUser(user: UserRecord): Omit<UserRecord, 'passwordHash'> {
    const { passwordHash: _removed, ...rest } = user;
    return rest;
  }

  async register(input: RegisterInput): Promise<{
    token: string;
    user: Omit<UserRecord, 'passwordHash'>;
    vendorProfile: VendorProfileRecord | null;
  }> {
    if (!input.password || input.password.length < 6) {
      throw new BadRequestError('Password must be at least 6 characters');
    }

    const role = input.role ?? 'customer';
    if (role !== 'customer' && role !== 'vendor') {
      throw new BadRequestError('Registration role must be customer or vendor');
    }

    if (role === 'vendor' && (!input.storeName || input.storeName.trim().length < 2)) {
      throw new BadRequestError('storeName (2-80 chars) is required for vendor registration');
    }

    const existing = await this.users.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    let userEntity: User;
    try {
      userEntity = new User({
        name: input.name,
        email: input.email,
        passwordHash,
        role,
      });
    } catch (err) {
      throw new BadRequestError((err as Error).message);
    }

    const createdUser = await this.users.create(userEntity);
    let vendorProfile: VendorProfileRecord | null = null;

    if (role === 'vendor') {
      vendorProfile = await this.vendors.create({
        userId: createdUser.id,
        storeName: input.storeName!.trim(),
        description: input.description?.trim(),
        phone: input.phone?.trim(),
        address: input.address?.trim(),
        logoUrl: input.logoUrl?.trim() || undefined,
      });
    }

    const token = this.signToken(createdUser);
    return { token, user: this.sanitizeUser(createdUser), vendorProfile };
  }

  async login(email: string, password: string): Promise<{
    token: string;
    user: Omit<UserRecord, 'passwordHash'>;
    vendorProfile: VendorProfileRecord | null;
  }> {
    if (!email || !password) {
      throw new BadRequestError('Email and password are required');
    }

    const user = await this.users.findByEmail(email, true);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password');
    }
    if (!user.isActive) {
      throw new ForbiddenError('Your account has been deactivated. Contact support.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const vendorProfile = user.role === 'vendor' ? await this.vendors.findByUserId(user.id) : null;
    const token = this.signToken(user);
    return { token, user: this.sanitizeUser(user), vendorProfile };
  }

  async firebaseLogin(idToken: string): Promise<{
    token: string;
    user: Omit<UserRecord, 'passwordHash'>;
    vendorProfile: VendorProfileRecord | null;
  }> {
    if (!idToken || !idToken.trim()) {
      throw new BadRequestError('Firebase ID token is required');
    }

    const decoded = await verifyFirebaseIdToken(idToken);
    if (!decoded.email) {
      throw new BadRequestError('Email permission is required for social login');
    }

    const normalizedEmail = decoded.email.toLowerCase().trim();
    let user = await this.users.findByFirebaseUid(decoded.uid);
    if (!user) {
      user = await this.users.findByEmail(normalizedEmail);
    }

    if (user) {
      if (!user.isActive) {
        throw new ForbiddenError('Your account has been deactivated. Contact support.');
      }
      if (user.role !== 'customer') {
        throw new ForbiddenError('Social login is only supported for customer accounts');
      }
      if (!user.firebaseUid) {
        const linked = await this.users.linkFirebaseAccount(user.id, decoded.uid);
        if (linked) {
          user = linked;
        }
      }
    } else {
      const rawName =
        typeof decoded.name === 'string' && decoded.name.trim().length >= 2
          ? decoded.name.trim()
          : normalizedEmail.split('@')[0];
      const safeName = rawName.length >= 2 ? rawName.slice(0, 60) : 'Customer';

      let userEntity: User;
      try {
        userEntity = new User({
          name: safeName,
          email: normalizedEmail,
          role: 'customer',
          authProvider: 'firebase',
          firebaseUid: decoded.uid,
        });
      } catch (err) {
        throw new BadRequestError((err as Error).message);
      }

      user = await this.users.create(userEntity);
    }

    const token = this.signToken(user);
    return { token, user: this.sanitizeUser(user), vendorProfile: null };
  }

  async getProfile(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    const vendorProfile = user.role === 'vendor' ? await this.vendors.findByUserId(user.id) : null;
    return { user: this.sanitizeUser(user), vendorProfile };
  }

  async updateProfile(userId: string, patch: { name?: string }) {
    if (patch.name !== undefined) {
      const trimmed = patch.name.trim();
      if (trimmed.length < 2 || trimmed.length > 60) {
        throw new BadRequestError('Name must be 2-60 characters');
      }
    }
    const updated = await this.users.updateProfile(userId, patch);
    if (!updated) throw new NotFoundError('User not found');
    return this.sanitizeUser(updated);
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestError('New password must be at least 6 characters');
    }
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundError('User not found');

    const withHash = await this.users.findByEmail(user.email, true);
    if (!withHash || !withHash.passwordHash) throw new NotFoundError('User not found');

    const ok = await bcrypt.compare(currentPassword, withHash.passwordHash);
    if (!ok) throw new UnauthorizedError('Current password is incorrect');

    const nextHash = await bcrypt.hash(newPassword, 10);
    await this.users.updatePassword(userId, nextHash);
  }
}
