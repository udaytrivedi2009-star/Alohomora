import { CartItem, CartRecord } from '../entities/Cart';

export interface ICartRepository {
  /** Returns the cart for a customer; creates one if it doesn't exist. */
  getByCustomerId(customerId: string): Promise<CartRecord>;
  /** Adds an item or increments quantity if it already exists. */
  addItem(customerId: string, item: CartItem): Promise<CartRecord>;
  /** Updates the quantity of an existing item (set to 0 to remove). */
  updateItemQty(customerId: string, productId: string, quantity: number): Promise<CartRecord | null>;
  /** Removes a specific product from the cart. */
  removeItem(customerId: string, productId: string): Promise<CartRecord | null>;
  /** Clears all items (e.g. after order placement). */
  clear(customerId: string): Promise<CartRecord | null>;
}
