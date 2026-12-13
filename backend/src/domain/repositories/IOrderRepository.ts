import { Order, OrderItem, OrderStatus } from '../entities/Order';

export interface CreateOrderDTO {
  orderGroupId: string;
  customerId: string;
  vendorId: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: string;
  status?: OrderStatus;
}

export interface IOrderRepository {
  createMany(orders: CreateOrderDTO[]): Promise<Order[]>;
  findById(id: string): Promise<Order | null>;
  findByCustomerId(customerId: string): Promise<Order[]>;
  findByVendorId(vendorId: string): Promise<Order[]>;
  findByOrderGroupId(orderGroupId: string): Promise<Order[]>;
  findAll(): Promise<Order[]>;
  updateStatus(id: string, status: OrderStatus): Promise<Order | null>;
}

