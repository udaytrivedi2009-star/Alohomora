// MongoDB implementation of the IUserRepository interface


import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { User } from '../../domain/entities/User';
import { UserModel } from '../models/UserModel';

export class MongoUserRepository implements IUserRepository {

  async findByEmail(email: string): Promise<User | null> {
    const user = await UserModel.findOne({ email });

    if (!user) return null;

    const data = user.toObject();

    return {
      ...data,
      _id: data._id.toString(),
    } as User;
  }

  async findById(id: string): Promise<User | null> {
    const user = await UserModel.findById(id);

    if (!user) return null;

    const data = user.toObject();

    return {
      ...data,
      _id: data._id.toString(),
    } as User;
  }

  async create(user: Partial<User>): Promise<User> {
    const newUser = await UserModel.create(user);

    const data = newUser.toObject();

    return {
      ...data,
      _id: data._id.toString(),
    } as User;
  }
}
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
      firebaseUid: doc.firebaseUid,
      authProvider: doc.authProvider,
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

  async findByFirebaseUid(firebaseUid: string): Promise<User | null> {
    const doc = await UserModel.findOne({ firebaseUid }).exec();
    return doc ? this.mapToEntity(doc) : null;
  }

  async create(user: CreateUserDTO): Promise<User> {
    const doc = await UserModel.create({
      name: user.name,
      email: user.email.toLowerCase().trim(),
      passwordHash: user.passwordHash,
      role: user.role,
      firebaseUid: user.firebaseUid,
      authProvider: user.authProvider ?? 'local',
    });
    return this.mapToEntity(doc);
  }

  async linkFirebaseAccount(userId: string, firebaseUid: string): Promise<User | null> {
    const doc = await UserModel.findByIdAndUpdate(
      userId,
      { $set: { firebaseUid } },
      { new: true }
    ).exec();
    return doc ? this.mapToEntity(doc) : null;
  }
}
