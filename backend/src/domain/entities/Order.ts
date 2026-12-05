export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderProps {
  id: string;
  orderGroupId: string;
  customerId: string;
  vendorId: string;
  items: OrderItem[];
  totalAmount: number;
  status?: OrderStatus;
  shippingAddress: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Order {
  readonly id: string;
  readonly orderGroupId: string;
  readonly customerId: string;
  readonly vendorId: string;
  readonly items: OrderItem[];
  readonly totalAmount: number;
  readonly status: OrderStatus;
  readonly shippingAddress: string;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;

  constructor(props: OrderProps) {
    this.id = props.id;
    this.orderGroupId = props.orderGroupId;
    this.customerId = props.customerId;
    this.vendorId = props.vendorId;
    this.items = props.items;
    this.totalAmount = props.totalAmount;
    this.status = props.status ?? 'pending';
    this.shippingAddress = props.shippingAddress;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
