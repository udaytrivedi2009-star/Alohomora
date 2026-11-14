import { User } from '../../domain/entities/User';
import { IUserRepository, CreateUserDTO } from '../../domain/repositories/IUserRepository';
import { UserModel, IUserDocument } from '../models/UserModel';

export class MongoUserRepository implements IUserRepository {
  private mapToEntity(doc: IUserDocument): User {
    return new User({
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      passwordHash: doc.passwordHash,
      role: doc.role,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    const doc = await UserModel.findOne({ email: email.toLowerCase().trim() }).exec();
    return doc ? this.mapToEntity(doc) : null;
  }

  async findById(id: string): Promise<User | null> {
    const doc = await UserModel.findById(id).exec();
    return doc ? this.mapToEntity(doc) : null;
  }

  async create(user: CreateUserDTO): Promise<User> {
    const doc = await UserModel.create({
      name: user.name,
      email: user.email.toLowerCase().trim(),
      passwordHash: user.passwordHash,
      role: user.role,
    });
    return this.mapToEntity(doc);
  }
}
