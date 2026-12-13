export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartRecord {
  id: string;
  customerId: string;
  items: CartItem[];
  updatedAt?: Date;
}
