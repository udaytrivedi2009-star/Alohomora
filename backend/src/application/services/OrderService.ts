import { ItemStatus, OrderRecord, OrderStatus, PaymentMethod, ShippingAddress } from '../../domain/entities/Order';
import { Role } from '../../domain/entities/User';
import { ICartRepository } from '../../domain/repositories/ICartRepository';
import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { IVendorProfileRepository } from '../../domain/repositories/IVendorProfileRepository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../errors/AppError';

export interface PlaceOrderInput {
  items?: Array<{ productId: string; quantity: number }>;
  shippingAddress: ShippingAddress;
  paymentMethod?: PaymentMethod;
}

export class OrderService {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly products: IProductRepository,
    private readonly carts: ICartRepository,
    private readonly vendors: IVendorProfileRepository
  ) {}

  private async enrichOrders(list: OrderRecord[]) {
    const vendorIds = Array.from(new Set(list.flatMap((o) => o.items.map((i) => i.vendorId))));
    const vendorProfiles = await this.vendors.findByUserIds(vendorIds);
    const vendorMap = new Map(vendorProfiles.map((v) => [v.userId, v.storeName]));

    return list.map((o) => ({
      ...o,
      items: o.items.map((i) => ({
        ...i,
        storeName: vendorMap.get(i.vendorId) ?? 'Marketplace Vendor',
      })),
    }));
  }

  async placeOrder(customerId: string, input: PlaceOrderInput) {
    let requestedItems = input.items;
    let usingCart = false;

    if (!requestedItems || requestedItems.length === 0) {
      const cart = await this.carts.getByCustomerId(customerId);
      requestedItems = cart.items;
      usingCart = true;
    }

    if (!requestedItems || requestedItems.length === 0) {
      throw new BadRequestError('Order must contain at least one item');
    }

    // Merge duplicate productIds
    const merged = new Map<string, number>();
    for (const item of requestedItems) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new BadRequestError('Item quantity must be a positive integer');
      }
      merged.set(item.productId, (merged.get(item.productId) ?? 0) + item.quantity);
    }

    const orderItems: Array<{
      productId: string;
      vendorId: string;
      name: string;
      priceAtPurchase: number;
      quantity: number;
    }> = [];

    for (const [productId, quantity] of merged.entries()) {
      const product = await this.products.findById(productId);
      if (!product || product.status !== 'active') {
        throw new BadRequestError(`Product ${productId} is unavailable`);
      }
      if (product.stock < quantity) {
        throw new BadRequestError(`Insufficient stock for "${product.name}". Available: ${product.stock}`);
      }
      orderItems.push({
        productId: product.id,
        vendorId: product.vendorId,
        name: product.name,
        priceAtPurchase: product.price,
        quantity,
      });
    }

    // Atomically decrement stock with compensating rollback on failure
    const decremented: Array<{ productId: string; quantity: number }> = [];
    try {
      for (const item of orderItems) {
        const ok = await this.products.decrementStock(item.productId, item.quantity);
        if (!ok) {
          throw new BadRequestError(`Insufficient stock for "${item.name}" during checkout`);
        }
        decremented.push({ productId: item.productId, quantity: item.quantity });
      }

      const order = await this.orders.create({
        customerId,
        items: orderItems,
        shippingAddress: input.shippingAddress,
        paymentMethod: input.paymentMethod ?? 'card',
      });

      if (usingCart) {
        await this.carts.clear(customerId);
      }

      const [enriched] = await this.enrichOrders([order]);
      return enriched;
    } catch (err) {
      for (const d of decremented) {
        await this.products.incrementStock(d.productId, d.quantity).catch(() => {});
      }
      throw err;
    }
  }

  async getMyOrders(customerId: string, page?: number, limit?: number) {
    const res = await this.orders.findByCustomer(customerId, page, limit);
    return {
      total: res.total,
      page: page ?? 1,
      limit: Math.min(Math.max(limit ?? 20, 1), 100),
      items: await this.enrichOrders(res.items),
    };
  }

  async getVendorOrders(vendorId: string, page?: number, limit?: number) {
    const res = await this.orders.findByVendor(vendorId, page, limit);
    return {
      total: res.total,
      page: page ?? 1,
      limit: Math.min(Math.max(limit ?? 20, 1), 100),
      items: await this.enrichOrders(res.items),
    };
  }

  async listAllOrders(page?: number, limit?: number) {
    const res = await this.orders.listAll(page, limit);
    return {
      total: res.total,
      page: page ?? 1,
      limit: Math.min(Math.max(limit ?? 20, 1), 100),
      items: await this.enrichOrders(res.items),
    };
  }

  async getOrderDetail(orderId: string, requesterId: string, role: Role) {
    const order = await this.orders.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');

    if (role === 'customer' && order.customerId !== requesterId) {
      throw new ForbiddenError('You do not have access to this order');
    }

    if (role === 'vendor') {
      const vendorItems = order.items.filter((i) => i.vendorId === requesterId);
      if (vendorItems.length === 0) {
        throw new ForbiddenError('You do not have items in this order');
      }
      const [enriched] = await this.enrichOrders([{ ...order, items: vendorItems }]);
      return enriched;
    }

    const [enriched] = await this.enrichOrders([order]);
    return enriched;
  }

  async cancelOrderByCustomer(orderId: string, customerId: string) {
    const order = await this.orders.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    if (order.customerId !== customerId) {
      throw new ForbiddenError('You can only cancel your own orders');
    }
    if (order.status === 'shipped' || order.status === 'delivered') {
      throw new BadRequestError(`Cannot cancel an order that is already ${order.status}`);
    }
    if (order.status === 'cancelled') {
      throw new BadRequestError('Order is already cancelled');
    }

    for (const item of order.items) {
      if (item.itemStatus !== 'cancelled') {
        await this.products.incrementStock(item.productId, item.quantity);
      }
    }

    const updated = await this.orders.updateStatus(orderId, 'cancelled', 'Cancelled by customer');
    if (order.paymentStatus === 'paid') {
      await this.orders.updatePayment(orderId, 'refunded');
    }
    const fresh = await this.orders.findById(orderId);
    const [enriched] = await this.enrichOrders([fresh ?? updated!]);
    return enriched;
  }

  async updateVendorItemStatus(orderId: string, vendorId: string, status: ItemStatus) {
    const order = await this.orders.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    if (order.status === 'cancelled') {
      throw new BadRequestError('Cannot update items on a cancelled order');
    }
    const hasVendorItems = order.items.some((i) => i.vendorId === vendorId);
    if (!hasVendorItems) {
      throw new ForbiddenError('You have no items in this order');
    }

    const vendorItemsBefore = order.items.filter((i) => i.vendorId === vendorId);
    if (status === 'cancelled') {
      for (const item of vendorItemsBefore) {
        if (item.itemStatus !== 'cancelled') {
          await this.products.incrementStock(item.productId, item.quantity);
        }
      }
    }

    await this.orders.updateItemStatus(orderId, vendorId, status);
    const updatedOrder = await this.orders.findById(orderId);
    if (!updatedOrder) throw new NotFoundError('Order not found');

    // Derive aggregate overall order status from item statuses
    const itemStatuses = updatedOrder.items.map((i) => i.itemStatus);
    let nextOverall: OrderStatus | null = null;
    if (itemStatuses.every((s) => s === 'cancelled')) {
      nextOverall = 'cancelled';
    } else {
      const activeStatuses = itemStatuses.filter((s) => s !== 'cancelled');
      if (activeStatuses.every((s) => s === 'delivered')) {
        nextOverall = 'delivered';
      } else if (activeStatuses.every((s) => s === 'shipped' || s === 'delivered')) {
        nextOverall = 'shipped';
      } else if (activeStatuses.some((s) => s === 'processing' || s === 'shipped' || s === 'delivered')) {
        if (updatedOrder.status === 'pending') nextOverall = 'confirmed';
      }
    }

    if (nextOverall && nextOverall !== updatedOrder.status) {
      await this.orders.updateStatus(orderId, nextOverall, `Vendor updated item status to ${status}`);
      if (nextOverall === 'cancelled' && updatedOrder.paymentStatus === 'paid') {
        await this.orders.updatePayment(orderId, 'refunded');
      }
    }

    const finalOrder = await this.orders.findById(orderId);
    const vendorOnly: OrderRecord = {
      ...(finalOrder ?? updatedOrder),
      items: (finalOrder ?? updatedOrder).items.filter((i) => i.vendorId === vendorId),
    };
    const [enriched] = await this.enrichOrders([vendorOnly]);
    return enriched;
  }

  async updateOrderStatusByAdmin(orderId: string, status: OrderStatus, note?: string) {
    const existing = await this.orders.findById(orderId);
    if (!existing) throw new NotFoundError('Order not found');

    if (status === 'cancelled' && existing.status !== 'cancelled') {
      for (const item of existing.items) {
        if (item.itemStatus !== 'cancelled') {
          await this.products.incrementStock(item.productId, item.quantity);
        }
      }
      if (existing.paymentStatus === 'paid') {
        await this.orders.updatePayment(orderId, 'refunded');
      }
    }

    const updated = await this.orders.updateStatus(orderId, status, note);
    if (!updated) throw new NotFoundError('Order not found');
    const [enriched] = await this.enrichOrders([updated]);
    return enriched;
  }
}
