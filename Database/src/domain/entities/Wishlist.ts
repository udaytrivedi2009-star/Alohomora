export interface WishlistRecord {
  id: string;
  customerId: string;
  productIds: string[];
  updatedAt?: Date;
}
