import { VendorProfileRecord, VendorStatus } from '../entities/VendorProfile';

export interface IVendorProfileRepository {
  create(data: Omit<VendorProfileRecord, 'id' | 'status' | 'createdAt'>): Promise<VendorProfileRecord>;
  findByUserId(userId: string): Promise<VendorProfileRecord | null>;
  findByUserIds(userIds: string[]): Promise<VendorProfileRecord[]>;
  findByStatus(status: VendorStatus): Promise<VendorProfileRecord[]>;
  listAll(): Promise<VendorProfileRecord[]>;
  update(userId: string, patch: Partial<Pick<VendorProfileRecord, 'storeName' | 'description' | 'logoUrl' | 'phone' | 'address'>>): Promise<VendorProfileRecord | null>;
  /** Admin actions */
  approve(userId: string): Promise<VendorProfileRecord | null>;
  suspend(userId: string): Promise<VendorProfileRecord | null>;
  isApproved(userId: string): Promise<boolean>;
}
