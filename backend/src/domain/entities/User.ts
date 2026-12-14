export type Role = 'admin' | 'vendor' | 'customer';
export type AuthProvider = 'local' | 'firebase';
export const ROLES: Role[] = ['admin', 'vendor', 'customer'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash?: string; // only present when explicitly requested
  role: Role;
  isActive: boolean;
  firebaseUid?: string;
  authProvider?: AuthProvider;
  createdAt?: Date;
  updatedAt?: Date;
}

/** Pure domain entity: no Mongoose / Express imports. */
export class User {
  public readonly name: string;
  public readonly email: string;
  public readonly passwordHash?: string;
  public readonly role: Role;
  public readonly isActive: boolean;
  public readonly firebaseUid?: string;
  public readonly authProvider: AuthProvider;

  constructor(props: {
    name: string;
    email: string;
    passwordHash?: string;
    role?: Role;
    isActive?: boolean;
    firebaseUid?: string;
    authProvider?: AuthProvider;
  }) {
    const name = (props.name ?? '').trim();
    const email = (props.email ?? '').trim().toLowerCase();
    const role = props.role ?? 'customer';
    const authProvider: AuthProvider = props.authProvider ?? 'local';
    if (name.length < 2 || name.length > 60) throw new Error('User name must be 2-60 characters');
    if (!EMAIL_RE.test(email)) throw new Error('Invalid email format');
    if (authProvider === 'local' && !props.passwordHash) {
      throw new Error('passwordHash is required (hash before creating a User)');
    }
    if (authProvider === 'firebase' && !props.firebaseUid) {
      throw new Error('firebaseUid is required for Firebase users');
    }
    if (!ROLES.includes(role)) throw new Error(`Invalid role: ${role}`);
    this.name = name;
    this.email = email;
    this.passwordHash = props.passwordHash;
    this.role = role;
    this.isActive = props.isActive ?? true;
    this.firebaseUid = props.firebaseUid;
    this.authProvider = authProvider;
  }
}
