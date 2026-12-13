export type VendorStatus = 'pending' | 'approved' | 'suspended';

export interface VendorProfileRecord {
  id: string;
  userId: string; // ref User (role = vendor)
  storeName: string;
  description?: string;
  logoUrl?: string;
  phone?: string;
  address?: string;
  status: VendorStatus;
  createdAt?: Date;
}
