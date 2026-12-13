import { ItemStatus, NewOrder, OrderRecord, OrderStatus, PaymentMethod, PaymentStatus } from '../entities/Order';

export interface PaymentUpdatePatch {
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  paidAt?: Date;
  status?: OrderStatus;
  note?: string;
}

export interface IOrderRepository {
  create(order: NewOrder): Promise<OrderRecord>;
  findById(id: string): Promise<OrderRecord | null>;
  findByCustomer(customerId: string, page?: number, limit?: number): Promise<{ items: OrderRecord[]; total: number }>;
  /** Orders containing this vendor's items; items are filtered to the vendor's own only. */
  findByVendor(vendorId: string, page?: number, limit?: number): Promise<{ items: OrderRecord[]; total: number }>;
  listAll(page?: number, limit?: number): Promise<{ items: OrderRecord[]; total: number }>;
  updateItemStatus(orderId: string, vendorId: string, status: ItemStatus): Promise<boolean>;
  updateStatus(orderId: string, status: OrderStatus, note?: string): Promise<OrderRecord | null>;
  updatePayment(orderId: string, paymentStatus: PaymentStatus): Promise<OrderRecord | null>;
  updatePaymentDetails(orderId: string, patch: PaymentUpdatePatch): Promise<OrderRecord | null>;
  hasCustomerPurchasedProduct(customerId: string, productId: string): Promise<boolean>;
}
