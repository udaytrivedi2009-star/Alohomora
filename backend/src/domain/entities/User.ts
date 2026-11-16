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


