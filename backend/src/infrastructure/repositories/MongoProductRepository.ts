import mongoose from 'mongoose';
import { Product } from '../../domain/entities/Product';
import {
  IProductRepository,
  CreateProductDTO,
  UpdateProductDTO,
  ProductFilter,
} from '../../domain/repositories/IProductRepository';
import { ProductModel, IProductDocument } from '../models/ProductModel';

export class MongoProductRepository implements IProductRepository {
  private mapToEntity(doc: IProductDocument): Product {
    return new Product({
      id: doc._id.toString(),
      name: doc.name,
      description: doc.description,
      price: doc.price,
      category: doc.category,
      stock: doc.stock,
      vendorId: doc.vendorId.toString(),
      images: doc.images,
      status: doc.status,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  async create(data: CreateProductDTO): Promise<Product> {
    const doc = await ProductModel.create({
      name: data.name,
      description: data.description,
      price: data.price,
      category: data.category,
      stock: data.stock,
      vendorId: new mongoose.Types.ObjectId(data.vendorId),
      images: data.images ?? [],
      status: data.status ?? 'active',
    });
    return this.mapToEntity(doc);
  }

  async findById(id: string): Promise<Product | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await ProductModel.findById(id).exec();
    return doc ? this.mapToEntity(doc) : null;
  }

  async findByVendorId(vendorId: string): Promise<Product[]> {
    if (!mongoose.Types.ObjectId.isValid(vendorId)) {
      return [];
    }
    const docs = await ProductModel.find({ vendorId: new mongoose.Types.ObjectId(vendorId) })
      .sort({ createdAt: -1 })
      .exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async findAll(filter?: ProductFilter): Promise<Product[]> {
    const query: Record<string, unknown> = {};

    if (filter?.category) {
      query.category = filter.category;
    }
    if (filter?.status) {
      query.status = filter.status;
    }
    if (filter?.vendorId && mongoose.Types.ObjectId.isValid(filter.vendorId)) {
      query.vendorId = new mongoose.Types.ObjectId(filter.vendorId);
    }
    if (filter?.search) {
      query.$or = [
        { name: { $regex: filter.search, $options: 'i' } },
        { description: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const docs = await ProductModel.find(query).sort({ createdAt: -1 }).exec();
    return docs.map((doc) => this.mapToEntity(doc));
  }

  async update(id: string, data: UpdateProductDTO): Promise<Product | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    const doc = await ProductModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).exec();
    return doc ? this.mapToEntity(doc) : null;
  }

  async delete(id: string): Promise<boolean> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }
    const result = await ProductModel.findByIdAndDelete(id).exec();
    return result !== null;
  }
}
