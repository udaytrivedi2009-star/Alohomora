import mongoose from 'mongoose';
import { Product } from '../../domain/entities/Product';
import {
  IProductRepository,
  CreateProductDTO,
  UpdateProductDTO,
  ProductFilter,
  PaginatedProducts,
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

  async findAll(filter?: ProductFilter): Promise<PaginatedProducts> {
    const query: Record<string, unknown> = {};

    // Basic filters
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

    // Price range filters
    if (filter?.minPrice !== undefined || filter?.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (filter.minPrice !== undefined) priceFilter.$gte = filter.minPrice;
      if (filter.maxPrice !== undefined) priceFilter.$lte = filter.maxPrice;
      query.price = priceFilter;
    }

    // Sorting
    const sortField = filter?.sortBy ?? 'createdAt';
    const sortDirection = filter?.order === 'asc' ? 1 : -1;
    const sortQuery: Record<string, 1 | -1> = { [sortField]: sortDirection };

    // Pagination
    const page = filter?.page ?? 1;
    const limit = filter?.limit ?? 20;
    const skip = (page - 1) * limit;

    // Run count + data fetch in parallel for efficiency
    const [total, docs] = await Promise.all([
      ProductModel.countDocuments(query).exec(),
      ProductModel.find(query).sort(sortQuery).skip(skip).limit(limit).exec(),
    ]);

    return {
      products: docs.map((doc) => this.mapToEntity(doc)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getCategories(): Promise<string[]> {
    return ProductModel.distinct('category').exec();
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

  // Week 2: Update only the vendor's own product
  async updateOwned(
    id: string,
    vendorId: string,
    data: UpdateProductDTO
  ): Promise<Product | null> {
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(vendorId)
    ) {
      return null;
    }

    const doc = await ProductModel.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(id),
        vendorId: new mongoose.Types.ObjectId(vendorId),
      },
      { $set: data },
      { new: true, runValidators: true }
    ).exec();

    return doc ? this.mapToEntity(doc) : null;
  }

  // Week 2: Delete only the vendor's own product
  async deleteOwned(
    id: string,
    vendorId: string
  ): Promise<boolean> {
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(vendorId)
    ) {
      return false;
    }

    const deleted = await ProductModel.findOneAndDelete({
      _id: new mongoose.Types.ObjectId(id),
      vendorId: new mongoose.Types.ObjectId(vendorId),
    }).exec();

    return deleted !== null;
  }

  async decrementStock(id: string, quantity: number): Promise<boolean> {
    if (!mongoose.Types.ObjectId.isValid(id) || quantity <= 0) {
      return false;
    }

    const doc = await ProductModel.findOneAndUpdate(
      { _id: id, status: 'active', stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    ).exec();

    if (!doc) {
      return false;
    }

    if (doc.stock === 0) {
      await ProductModel.updateOne(
        { _id: id, stock: 0, status: 'active' },
        { $set: { status: 'out_of_stock' } }
      ).exec();
    }

    return true;
  }

  async incrementStock(id: string, quantity: number): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(id) || quantity <= 0) {
      return;
    }

    const doc = await ProductModel.findByIdAndUpdate(
      id,
      { $inc: { stock: quantity } },
      { new: true }
    ).exec();

    if (doc && doc.stock > 0 && doc.status === 'out_of_stock') {
      await ProductModel.updateOne(
        { _id: id, status: 'out_of_stock' },
        { $set: { status: 'active' } }
      ).exec();
    }
  }
}
