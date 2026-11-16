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

