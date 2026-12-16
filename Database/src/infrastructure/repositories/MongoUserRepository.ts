import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { User, UserRecord } from '../../domain/entities/User';
import { UserModel } from '../database/models/UserModel';
import { pageArgs, toDomain, toDomainList } from './mapper';

export class MongoUserRepository implements IUserRepository {
  async create(user: User): Promise<UserRecord> {
    const doc = await UserModel.create({
      name: user.name, email: user.email, passwordHash: user.passwordHash, role: user.role, isActive: user.isActive,
      
    });
    const obj: any = doc.toObject();
    delete obj.passwordHash; // never leak the hash from create()
    return toDomain<UserRecord>(obj) as UserRecord;
  }
  async findById(id: string): Promise<UserRecord | null> {
    return toDomain<UserRecord>(await UserModel.findById(id).lean());
  }
  async findByEmail(email: string, includePassword = false): Promise<UserRecord | null> {
    const q = UserModel.findOne({ email: email.toLowerCase().trim() });
    if (includePassword) q.select('+passwordHash');
    return toDomain<UserRecord>(await q.lean());
  }
  async list(page?: number, limit?: number) {
    const { skip, limit: l } = pageArgs(page, limit);
    const [items, total] = await Promise.all([
      UserModel.find().sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
      UserModel.countDocuments(),
    ]);
    return { items: toDomainList<UserRecord>(items), total };
  }

  async setActive(id: string, isActive: boolean): Promise<UserRecord | null> {
    return toDomain<UserRecord>(await UserModel.findByIdAndUpdate(id, { isActive }, { new: true }).lean());
  }
}
