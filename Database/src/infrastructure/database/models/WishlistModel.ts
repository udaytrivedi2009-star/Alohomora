import { Schema, model } from 'mongoose';

const wishlistSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    productIds: { type: [{ type: Schema.Types.ObjectId, ref: 'Product' }], default: [] },
  },
  { timestamps: true }
);

export const WishlistModel = model('Wishlist', wishlistSchema);
