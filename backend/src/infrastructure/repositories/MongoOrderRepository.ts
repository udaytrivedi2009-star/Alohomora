import mongoose from 'mongoose';
import { Order, OrderStatus } from '../../domain/entities/Order';
import { CreateOrderDTO, IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { OrderModel, IOrderDocument } from '../models/OrderModel';

export class MongoOrderRepository implements IOrderRepository {
  private mapToEntity(doc: IOrderDocument): Order {
    return new Order({
      id: doc._id.toString(),
      orderGroupId: doc.orderGroupId,
      customerId: doc.customerId.toString(),
      vendorId: doc.vendorId.toString(),
      items: doc.items.map((item) => ({
        productId: item.productId.toString(),
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })),
      totalAmount: doc.totalAmount,
      status: doc.status,
      shippingAddress: doc.shippingAddress,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  async createMany(orders: CreateOrderDTO[]): Promise<Order[]> {
    const payload = orders.map((order) => ({
      orderGroupId: order.orderGroupId,
      customerId: new mongoose.Types.ObjectId(order.customerId),
      vendorId: new mongoose.Types.ObjectId(order.vendorId),
      items: order.items.map((item) => ({
        productId: new mongoose.Types.ObjectId(item.productId),
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })),
      totalAmount: order.totalAmount,
      status: order.status ?? 'pending',
      shippingAddress: order.shippingAddress,
    }));

    const docs = await OrderModel.insertMany(payload);
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findById(id: string): Promise<Order | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await OrderModel.findById(id).exec();
    return doc ? this.mapToEntity(doc) : null;
  }

  async findByCustomerId(customerId: string): Promise<Order[]> {
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return [];
    }
    const docs = await OrderModel.find({
      customerId: new mongoose.Types.ObjectId(customerId),
    })
      .sort({ createdAt: -1 })
      .exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findByVendorId(vendorId: string): Promise<Order[]> {
    if (!mongoose.Types.ObjectId.isValid(vendorId)) {
      return [];
    }
    const docs = await OrderModel.find({
      vendorId: new mongoose.Types.ObjectId(vendorId),
    })
      .sort({ createdAt: -1 })
      .exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findByOrderGroupId(orderGroupId: string): Promise<Order[]> {
    const docs = await OrderModel.find({ orderGroupId })
      .sort({ createdAt: -1 })
      .exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findAll(): Promise<Order[]> {
    const docs = await OrderModel.find().sort({ createdAt: -1 }).exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await OrderModel.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true, runValidators: true }
    ).exec();
    return doc ? this.mapToEntity(doc) : null;
  }
}

