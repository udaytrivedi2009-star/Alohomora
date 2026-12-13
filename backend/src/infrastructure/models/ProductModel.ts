import mongoose, { Document, Schema } from 'mongoose';
import { ProductStatus } from '../../domain/entities/Product';

export interface IProductDocument extends Document {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  vendorId: mongoose.Types.ObjectId;
  images: string[];
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProductDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    vendorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['active', 'draft', 'out_of_stock'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

export const ProductModel = mongoose.model<IProductDocument>('Product', productSchema);
