// Repository interface for User domain operations

import { User } from '../entities/User';

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;

  findById(id: string): Promise<User | null>;

  create(user: Partial<User>): Promise<User>;
import { AuthProvider, User, UserRole } from '../entities/User';

export interface CreateUserDTO {
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  firebaseUid?: string;
  authProvider?: AuthProvider;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findByFirebaseUid(firebaseUid: string): Promise<User | null>;
  create(user: CreateUserDTO): Promise<User>;
  linkFirebaseAccount(userId: string, firebaseUid: string): Promise<User | null>;
}
