// Domain entity representing a User in the marketplace

export interface User {
  _id?: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'vendor' | 'customer';
  createdAt?: Date;
  updatedAt?: Date;
}

export type UserRole = 'admin' | 'vendor' | 'customer';
export type AuthProvider = 'local' | 'firebase';

export interface UserProps {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  firebaseUid?: string;
  authProvider?: AuthProvider;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: Date;
  updatedAt?: Date;
}

export class User {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly passwordHash?: string;
  readonly role: UserRole;
  readonly firebaseUid?: string;
  readonly authProvider: AuthProvider;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;

  constructor(props: UserProps) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
    this.role = props.role;
    this.firebaseUid = props.firebaseUid;
    this.authProvider = props.authProvider ?? 'local';
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  toSafeObject(): SafeUser {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
