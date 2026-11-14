import { User, UserRole } from '../entities/User';

export interface CreateUserDTO {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(user: CreateUserDTO): Promise<User>;
}
