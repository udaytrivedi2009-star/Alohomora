import { User, UserRecord } from '../entities/User';

export interface IUserRepository {
  create(user: User): Promise<UserRecord>;
  findById(id: string): Promise<UserRecord | null>;
  /** includePassword = true is for login only. */
  findByEmail(email: string, includePassword?: boolean): Promise<UserRecord | null>;
  list(page?: number, limit?: number): Promise<{ items: UserRecord[]; total: number }>;
  setActive(id: string, isActive: boolean): Promise<UserRecord | null>;
}
