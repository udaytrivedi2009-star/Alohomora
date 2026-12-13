import { Schema, model } from 'mongoose';

const imageSchema = new Schema(
  {
    url: { type: String, required: true, match: [/^https?:\/\//, 'Image url must be http(s)'] },
    publicId: { type: String }, // e.g. Cloudinary public_id, used for deletion
  },
  { _id: false }
);

const productSchema = new Schema(
  {
    // vendorId = the vendor's User _id (same value stored in the JWT)
    vendorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 4000, default: '' },
    price: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
    stock: {
      type: Number, required: true, min: [0, 'Stock cannot be negative'], default: 0,
      validate: { validator: Number.isInteger, message: 'Stock must be an integer' },
    },
    images: { type: [imageSchema], default: [], validate: [(v: unknown[]) => v.length <= 8, 'Max 8 images'] },
    status: { type: String, enum: ['active', 'draft', 'archived'], default: 'active' },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

productSchema.index({ vendorId: 1, createdAt: -1 });          // vendor dashboard
productSchema.index({ categoryId: 1, price: 1 });             // category + price filter
productSchema.index({ status: 1, createdAt: -1 });            // public listing
productSchema.index({ name: 'text', description: 'text' });   // search (Week 3)

export const ProductModel = model('Product', productSchema);
