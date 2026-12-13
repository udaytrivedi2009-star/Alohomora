import { WishlistRecord } from '../entities/Wishlist';

export interface IWishlistRepository {
  /** Returns the wishlist for a customer; creates one if it doesn't exist. */
  getByCustomerId(customerId: string): Promise<WishlistRecord>;
  /** Adds a product (no-op if already present). */
  addProduct(customerId: string, productId: string): Promise<WishlistRecord>;
  /** Removes a product. */
  removeProduct(customerId: string, productId: string): Promise<WishlistRecord | null>;
  /** Checks if a product is in the customer's wishlist. */
  hasProduct(customerId: string, productId: string): Promise<boolean>;
  /** Clears the entire wishlist. */
  clear(customerId: string): Promise<WishlistRecord | null>;
}
