import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { User, UserRecord } from '../../domain/entities/User';
import { UserModel } from '../database/models/UserModel';
import { pageArgs, toDomain, toDomainList } from './mapper';

export class MongoUserRepository implements IUserRepository {
  async create(user: User): Promise<UserRecord> {
    const doc = await UserModel.create({
      name: user.name,
      email: user.email,
      ...(user.passwordHash ? { passwordHash: user.passwordHash } : {}),
      role: user.role,
      isActive: user.isActive,
      ...(user.firebaseUid ? { firebaseUid: user.firebaseUid } : {}),
      authProvider: user.authProvider,
    });
    const obj: any = doc.toObject();
    delete obj.passwordHash; // never leak the hash from create()
    return toDomain<UserRecord>(obj) as UserRecord;
  }

  async findById(id: string): Promise<UserRecord | null> {
    return toDomain<UserRecord>(await UserModel.findById(id).lean());
  }

  async findByIds(ids: string[]): Promise<UserRecord[]> {
    if (ids.length === 0) return [];
    return toDomainList<UserRecord>(await UserModel.find({ _id: { $in: ids } }).lean());
  }

  async findByEmail(email: string, includePassword = false): Promise<UserRecord | null> {
    const q = UserModel.findOne({ email: email.toLowerCase().trim() });
    if (includePassword) q.select('+passwordHash');
    return toDomain<UserRecord>(await q.lean());
  }

  async findByFirebaseUid(firebaseUid: string): Promise<UserRecord | null> {
    return toDomain<UserRecord>(await UserModel.findOne({ firebaseUid }).lean());
  }

  async linkFirebaseAccount(id: string, firebaseUid: string): Promise<UserRecord | null> {
    return toDomain<UserRecord>(
      await UserModel.findByIdAndUpdate(id, { $set: { firebaseUid } }, { new: true }).lean()
    );
  }

  async list(page?: number, limit?: number) {
    const { skip, limit: l } = pageArgs(page, limit);
    const [items, total] = await Promise.all([
      UserModel.find().sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
      UserModel.countDocuments(),
    ]);
    return { items: toDomainList<UserRecord>(items), total };
  }

  async updateProfile(id: string, patch: { name?: string }): Promise<UserRecord | null> {
    const safe: Record<string, unknown> = {};
    if (patch.name !== undefined) safe.name = patch.name.trim();
    return toDomain<UserRecord>(await UserModel.findByIdAndUpdate(id, { $set: safe }, { new: true, runValidators: true }).lean());
  }

  async updatePassword(id: string, passwordHash: string): Promise<boolean> {
    const res = await UserModel.updateOne({ _id: id }, { $set: { passwordHash } });
    return res.matchedCount === 1;
  }

  async setActive(id: string, isActive: boolean): Promise<UserRecord | null> {
    return toDomain<UserRecord>(await UserModel.findByIdAndUpdate(id, { isActive }, { new: true }).lean());
  }
}
