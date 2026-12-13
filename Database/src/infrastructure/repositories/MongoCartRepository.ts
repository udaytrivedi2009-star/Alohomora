import { ICartRepository } from '../../domain/repositories/ICartRepository';
import { CartItem, CartRecord } from '../../domain/entities/Cart';
import { CartModel } from '../database/models/CartModel';
import { toDomain } from './mapper';

function mapCart(doc: any): CartRecord {
  if (!doc) return null as any;
  return {
    id: String(doc._id),
    customerId: String(doc.customerId),
    items: (doc.items ?? []).map((i: any) => ({
      productId: String(i.productId),
      quantity: i.quantity,
    })),
    updatedAt: doc.updatedAt,
  };
}

export class MongoCartRepository implements ICartRepository {
  async getByCustomerId(customerId: string): Promise<CartRecord> {
    let doc = await CartModel.findOne({ customerId }).lean();
    if (!doc) {
      doc = (await CartModel.create({ customerId, items: [] })).toObject();
    }
    return mapCart(doc);
  }

  async addItem(customerId: string, item: CartItem): Promise<CartRecord> {
    // Try to increment quantity on an existing item first
    let doc = await CartModel.findOneAndUpdate(
      { customerId, 'items.productId': item.productId },
      { $inc: { 'items.$.quantity': item.quantity } },
      { new: true }
    ).lean();

    if (!doc) {
      // Product not in cart yet — push or upsert the whole cart
      doc = await CartModel.findOneAndUpdate(
        { customerId },
        { $push: { items: { productId: item.productId, quantity: item.quantity } } },
        { new: true, upsert: true }
      ).lean();
    }

    return mapCart(doc);
  }

  async updateItemQty(customerId: string, productId: string, quantity: number): Promise<CartRecord | null> {
    if (quantity <= 0) return this.removeItem(customerId, productId);
    const doc = await CartModel.findOneAndUpdate(
      { customerId, 'items.productId': productId },
      { $set: { 'items.$.quantity': quantity } },
      { new: true }
    ).lean();
    return doc ? mapCart(doc) : null;
  }

  async removeItem(customerId: string, productId: string): Promise<CartRecord | null> {
    const doc = await CartModel.findOneAndUpdate(
      { customerId },
      { $pull: { items: { productId } } },
      { new: true }
    ).lean();
    return doc ? mapCart(doc) : null;
  }

  async clear(customerId: string): Promise<CartRecord | null> {
    const doc = await CartModel.findOneAndUpdate(
      { customerId },
      { $set: { items: [] } },
      { new: true }
    ).lean();
    return doc ? mapCart(doc) : null;
  }
}
