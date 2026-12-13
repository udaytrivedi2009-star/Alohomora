import { randomUUID } from 'crypto';
import { Order, OrderItem, OrderStatus } from '../../domain/entities/Order';
import { Product } from '../../domain/entities/Product';
import { UserRole } from '../../domain/entities/User';
import { CreateOrderDTO, IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { AppError } from '../errors/AppError';

export interface PlaceOrderItemInput {
  productId: string;
  quantity: number;
}

export interface PlaceOrderInput {
  items: PlaceOrderItemInput[];
  shippingAddress: string;
}

export interface PlacedOrderResult {
  orderGroupId: string;
  customerId: string;
  shippingAddress: string;
  grandTotal: number;
  vendorCount: number;
  orders: Order[];
}

export class OrderService {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly productRepository: IProductRepository
  ) {}

  private async rollbackReservedStock(
    reserved: Array<{ productId: string; quantity: number }>
  ): Promise<void> {
    await Promise.all(
      reserved.map((item) => this.productRepository.incrementStock(item.productId, item.quantity))
    );
  }

  /**
   * Places an order from a customer's cart items and splits them into
   * separate vendor-specific orders grouped under one orderGroupId.
   */
  async placeOrder(customerId: string, input: PlaceOrderInput): Promise<PlacedOrderResult> {
    if (!customerId) {
      throw new AppError(400, 'Customer ID is required');
    }

    const trimmedAddress = input.shippingAddress.trim();
    if (!trimmedAddress) {
      throw new AppError(400, 'Shipping address is required');
    }

    if (!input.items || input.items.length === 0) {
      throw new AppError(400, 'Order must contain at least one item');
    }

    // Merge duplicate productIds in the cart so stock validation is accurate
    const mergedQuantities = new Map<string, number>();
    for (const item of input.items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new AppError(400, 'Item quantity must be a positive integer');
      }
      const existingQty = mergedQuantities.get(item.productId) ?? 0;
      mergedQuantities.set(item.productId, existingQty + item.quantity);
    }

    const uniqueItems = Array.from(mergedQuantities.entries()).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));

    // Fetch authoritative product details from DB (never trust client price/vendorId)
    const fetchedProducts = await Promise.all(
      uniqueItems.map((item) => this.productRepository.findById(item.productId))
    );

    const validatedEntries: Array<{ product: Product; quantity: number }> = [];
    for (let i = 0; i < uniqueItems.length; i++) {
      const { productId, quantity } = uniqueItems[i];
      const product = fetchedProducts[i];

      if (!product) {
        throw new AppError(404, `Product not found: ${productId}`);
      }
      if (product.status !== 'active') {
        throw new AppError(400, `Product "${product.name}" is currently unavailable`);
      }
      if (product.stock < quantity) {
        throw new AppError(
          400,
          `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${quantity}`
        );
      }

      validatedEntries.push({ product, quantity });
    }

    // Reserve stock atomically with rollback if any concurrent checkout conflicts
    const reservedItems: Array<{ productId: string; quantity: number }> = [];
    for (const { product, quantity } of validatedEntries) {
      const decremented = await this.productRepository.decrementStock(product.id, quantity);
      if (!decremented) {
        await this.rollbackReservedStock(reservedItems);
        throw new AppError(
          400,
          `Insufficient stock or unavailable product for "${product.name}"`
        );
      }
      reservedItems.push({ productId: product.id, quantity });
    }

    // Split validated items into separate buckets per vendorId
    const vendorBuckets = new Map<string, { items: OrderItem[]; totalAmount: number }>();

    for (const { product, quantity } of validatedEntries) {
      const subtotal = Number((product.price * quantity).toFixed(2));
      const orderItem: OrderItem = {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        subtotal,
      };

      const bucket = vendorBuckets.get(product.vendorId);
      if (bucket) {
        bucket.items.push(orderItem);
        bucket.totalAmount = Number((bucket.totalAmount + subtotal).toFixed(2));
      } else {
        vendorBuckets.set(product.vendorId, {
          items: [orderItem],
          totalAmount: subtotal,
        });
      }
    }

    const orderGroupId = randomUUID();
    const ordersToCreate: CreateOrderDTO[] = Array.from(vendorBuckets.entries()).map(
      ([vendorId, bucket]) => ({
        orderGroupId,
        customerId,
        vendorId,
        items: bucket.items,
        totalAmount: bucket.totalAmount,
        shippingAddress: trimmedAddress,
        status: 'pending',
      })
    );

    let createdOrders: Order[];
    try {
      createdOrders = await this.orderRepository.createMany(ordersToCreate);
    } catch (error) {
      await this.rollbackReservedStock(reservedItems);
      throw error;
    }

    const grandTotal = Number(
      createdOrders.reduce((sum, order) => sum + order.totalAmount, 0).toFixed(2)
    );

    return {
      orderGroupId,
      customerId,
      shippingAddress: trimmedAddress,
      grandTotal,
      vendorCount: createdOrders.length,
      orders: createdOrders,
    };
  }

  async getCustomerOrders(customerId: string): Promise<Order[]> {
    if (!customerId) {
      throw new AppError(400, 'Customer ID is required');
    }
    return this.orderRepository.findByCustomerId(customerId);
  }

  async getVendorOrders(vendorId: string): Promise<Order[]> {
    if (!vendorId) {
      throw new AppError(400, 'Vendor ID is required');
    }
    return this.orderRepository.findByVendorId(vendorId);
  }

  async getAllOrders(): Promise<Order[]> {
    return this.orderRepository.findAll();
  }

  async getOrderById(
    id: string,
    requesterId: string,
    requesterRole: UserRole
  ): Promise<Order> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    const isAuthorized =
      requesterRole === 'admin' ||
      order.customerId === requesterId ||
      order.vendorId === requesterId;

    if (!isAuthorized) {
      throw new AppError(403, 'Forbidden: You do not have access to this order');
    }

    return order;
  }

  async updateVendorOrderStatus(
    id: string,
    vendorId: string,
    status: OrderStatus
  ): Promise<Order> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    if (order.vendorId !== vendorId) {
      throw new AppError(403, 'Forbidden: You can only update your own vendor orders');
    }

    if (order.status === 'delivered' || order.status === 'cancelled') {
      throw new AppError(400, `Cannot change status of an already ${order.status} order`);
    }

    if (order.status === status) {
      return order;
    }

    const updated = await this.orderRepository.updateStatus(id, status);
    if (!updated) {
      throw new AppError(500, 'Failed to update order status');
    }

    if (status === 'cancelled') {
      await Promise.all(
        order.items.map((item) =>
          this.productRepository.incrementStock(item.productId, item.quantity)
        )
      );
    }

    return updated;
  }
}
