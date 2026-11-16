// Repository interface for User domain operations

import { User } from '../entities/User';

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;

  findById(id: string): Promise<User | null>;

  create(user: Partial<User>): Promise<User>;
}
