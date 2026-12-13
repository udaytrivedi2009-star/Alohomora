import { Types } from 'mongoose';
import { IOrderRepository, PaymentUpdatePatch } from '../../domain/repositories/IOrderRepository';
import { ItemStatus, NewOrder, OrderRecord, OrderStatus, PaymentStatus } from '../../domain/entities/Order';
import { OrderModel } from '../database/models/OrderModel';
import { pageArgs, toDomain, toDomainList } from './mapper';

export class MongoOrderRepository implements IOrderRepository {
  async create(o: NewOrder) {
    const totalAmount = o.items.reduce((sum, i) => sum + i.priceAtPurchase * i.quantity, 0);
    const doc = await OrderModel.create({
      customerId: o.customerId,
      items: o.items.map((i) => ({ ...i, itemStatus: 'pending' })),
      shippingAddress: o.shippingAddress,
      totalAmount,
      paymentStatus: o.paymentStatus ?? 'pending',
      paymentMethod: o.paymentMethod ?? 'card',
      statusHistory: [{ status: 'pending', note: 'Order placed', updatedAt: new Date() }],
    });
    return toDomain<OrderRecord>(doc.toObject()) as OrderRecord;
  }

  async findById(id: string) { return toDomain<OrderRecord>(await OrderModel.findById(id).lean()); }

  async findByCustomer(customerId: string, page?: number, limit?: number) {
    const { skip, limit: l } = pageArgs(page, limit);
    const [items, total] = await Promise.all([
      OrderModel.find({ customerId }).sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
      OrderModel.countDocuments({ customerId }),
    ]);
    return { items: toDomainList<OrderRecord>(items), total };
  }

  async findByVendor(vendorId: string, page?: number, limit?: number) {
    const { skip, limit: l } = pageArgs(page, limit);
    const filter = { 'items.vendorId': new Types.ObjectId(vendorId) };
    const [docs, total] = await Promise.all([
      OrderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
      OrderModel.countDocuments(filter),
    ]);
    const items = toDomainList<OrderRecord>(docs).map((o) => ({
      ...o,
      items: o.items.filter((i) => i.vendorId === vendorId), // a vendor never sees other vendors' lines
    }));
    return { items, total };
  }

  async listAll(page?: number, limit?: number) {
    const { skip, limit: l } = pageArgs(page, limit);
    const [items, total] = await Promise.all([
      OrderModel.find().sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
      OrderModel.countDocuments(),
    ]);
    return { items: toDomainList<OrderRecord>(items), total };
  }

  async updateItemStatus(orderId: string, vendorId: string, status: ItemStatus) {
    const res = await OrderModel.updateOne(
      { _id: orderId, 'items.vendorId': new Types.ObjectId(vendorId) },
      { $set: { 'items.$[i].itemStatus': status } },
      { arrayFilters: [{ 'i.vendorId': new Types.ObjectId(vendorId) }] }
    );
    return res.matchedCount > 0;
  }

  async updateStatus(orderId: string, status: OrderStatus, note?: string) {
    return toDomain<OrderRecord>(
      await OrderModel.findByIdAndUpdate(
        orderId,
        {
          $set: { status },
          $push: { statusHistory: { status, note: note ?? `Order status updated to ${status}`, updatedAt: new Date() } },
        },
        { new: true }
      ).lean()
    );
  }

  async updatePayment(orderId: string, paymentStatus: PaymentStatus) {
    return toDomain<OrderRecord>(await OrderModel.findByIdAndUpdate(orderId, { paymentStatus }, { new: true }).lean());
  }

  async updatePaymentDetails(orderId: string, patch: PaymentUpdatePatch) {
    const $set: Record<string, unknown> = { paymentStatus: patch.paymentStatus };
    if (patch.paymentMethod !== undefined) $set.paymentMethod = patch.paymentMethod;
    if (patch.transactionId !== undefined) $set.transactionId = patch.transactionId;
    if (patch.paidAt !== undefined) $set.paidAt = patch.paidAt;
    if (patch.status !== undefined) $set.status = patch.status;

    const update: Record<string, unknown> = { $set };
    if (patch.status !== undefined) {
      update.$push = {
        statusHistory: {
          status: patch.status,
          note: patch.note ?? `Order ${patch.status} after payment update`,
          updatedAt: new Date(),
        },
      };
    }

    return toDomain<OrderRecord>(await OrderModel.findByIdAndUpdate(orderId, update, { new: true }).lean());
  }

  async hasCustomerPurchasedProduct(customerId: string, productId: string): Promise<boolean> {
    const exists = await OrderModel.exists({
      customerId,
      'items.productId': productId,
      status: { $ne: 'cancelled' },
    });
    return exists !== null;
  }
}
