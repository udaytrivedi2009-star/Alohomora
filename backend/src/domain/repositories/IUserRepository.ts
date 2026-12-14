import { User, UserRecord } from '../entities/User';

export interface IUserRepository {
  create(user: User): Promise<UserRecord>;
  findById(id: string): Promise<UserRecord | null>;
  findByIds(ids: string[]): Promise<UserRecord[]>;
  /** includePassword = true is for login only. */
  findByEmail(email: string, includePassword?: boolean): Promise<UserRecord | null>;
  findByFirebaseUid(firebaseUid: string): Promise<UserRecord | null>;
  linkFirebaseAccount(id: string, firebaseUid: string): Promise<UserRecord | null>;
  list(page?: number, limit?: number): Promise<{ items: UserRecord[]; total: number }>;
  updateProfile(id: string, patch: { name?: string }): Promise<UserRecord | null>;
  updatePassword(id: string, passwordHash: string): Promise<boolean>;
  setActive(id: string, isActive: boolean): Promise<UserRecord | null>;
}
