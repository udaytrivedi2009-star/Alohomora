import { IWishlistRepository } from '../../domain/repositories/IWishlistRepository';
import { WishlistRecord } from '../../domain/entities/Wishlist';
import { WishlistModel } from '../database/models/WishlistModel';

function mapWishlist(doc: any): WishlistRecord {
  if (!doc) return null as any;
  return {
    id: String(doc._id),
    customerId: String(doc.customerId),
    productIds: (doc.productIds ?? []).map(String),
    updatedAt: doc.updatedAt,
  };
}

export class MongoWishlistRepository implements IWishlistRepository {
  async getByCustomerId(customerId: string): Promise<WishlistRecord> {
    let doc = await WishlistModel.findOne({ customerId }).lean();
    if (!doc) {
      doc = (await WishlistModel.create({ customerId, productIds: [] })).toObject();
    }
    return mapWishlist(doc);
  }

  async addProduct(customerId: string, productId: string): Promise<WishlistRecord> {
    const doc = await WishlistModel.findOneAndUpdate(
      { customerId },
      { $addToSet: { productIds: productId } },
      { new: true, upsert: true }
    ).lean();
    return mapWishlist(doc);
  }

  async removeProduct(customerId: string, productId: string): Promise<WishlistRecord | null> {
    const doc = await WishlistModel.findOneAndUpdate(
      { customerId },
      { $pull: { productIds: productId } },
      { new: true }
    ).lean();
    return doc ? mapWishlist(doc) : null;
  }

  async hasProduct(customerId: string, productId: string): Promise<boolean> {
    return (await WishlistModel.exists({ customerId, productIds: productId })) !== null;
  }

  async clear(customerId: string): Promise<WishlistRecord | null> {
    const doc = await WishlistModel.findOneAndUpdate(
      { customerId },
      { $set: { productIds: [] } },
      { new: true }
    ).lean();
    return doc ? mapWishlist(doc) : null;
  }
}
