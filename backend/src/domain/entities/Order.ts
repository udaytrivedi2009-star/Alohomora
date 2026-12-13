export type ItemStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMethod = 'card' | 'upi' | 'cod';

export interface OrderItem {
  productId: string;
  vendorId: string;
  name: string;            // snapshot at purchase time
  priceAtPurchase: number; // snapshot at purchase time
  quantity: number;
  itemStatus: ItemStatus;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  updatedAt: Date;
}

export interface OrderRecord {
  id: string;
  customerId: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  paidAt?: Date;
  status: OrderStatus;
  statusHistory?: StatusHistoryEntry[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NewOrder {
  customerId: string;
  items: Omit<OrderItem, 'itemStatus'>[];
  shippingAddress: ShippingAddress;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
}
