export type ItemStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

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

export interface OrderRecord {
  id: string;
  customerId: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt?: Date;
}

export interface NewOrder {
  customerId: string;
  items: Omit<OrderItem, 'itemStatus'>[];
  shippingAddress: ShippingAddress;
  paymentStatus?: PaymentStatus;
}
