import { Schema, model } from 'mongoose';

const reviewSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5, validate: { validator: Number.isInteger, message: 'Rating must be an integer' } },
    title: { type: String, trim: true, maxlength: 120, default: '' },
    comment: { type: String, trim: true, maxlength: 2000, default: '' },
    isVerifiedPurchase: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// One review per customer per product
reviewSchema.index({ productId: 1, customerId: 1 }, { unique: true });
// Reviews for a product page (newest first)
reviewSchema.index({ productId: 1, createdAt: -1 });
// A customer's review history
reviewSchema.index({ customerId: 1, createdAt: -1 });

export const ReviewModel = model('Review', reviewSchema);
