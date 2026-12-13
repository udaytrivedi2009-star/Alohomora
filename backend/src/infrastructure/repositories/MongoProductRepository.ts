import { FilterQuery, SortOrder } from 'mongoose';
import { IProductRepository, ProductFilters, ProductPatch } from '../../domain/repositories/IProductRepository';
import { Product, ProductRecord } from '../../domain/entities/Product';
import { ProductModel } from '../database/models/ProductModel';
import { pageArgs, toDomain, toDomainList } from './mapper';

const PATCHABLE: (keyof ProductPatch)[] = ['name', 'description', 'price', 'stock', 'categoryId', 'images', 'status'];

const SORT_MAP: Record<NonNullable<ProductFilters['sort']>, Record<string, SortOrder>> = {
  newest: { createdAt: -1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1, createdAt: -1 },
};

export class MongoProductRepository implements IProductRepository {
  async create(p: Product): Promise<ProductRecord> {
    const doc = await ProductModel.create({
      vendorId: p.vendorId, categoryId: p.categoryId, name: p.name, description: p.description,
      price: p.price, stock: p.stock, images: p.images, status: p.status,
    });
    return toDomain<ProductRecord>(doc.toObject()) as ProductRecord;
  }

  async findById(id: string) {
    return toDomain<ProductRecord>(await ProductModel.findById(id).lean());
  }

  async findByIds(ids: string[]) {
    if (ids.length === 0) return [];
    return toDomainList<ProductRecord>(await ProductModel.find({ _id: { $in: ids } }).lean());
  }

  async search(f: ProductFilters) {
    const query: FilterQuery<any> = { status: f.status ?? 'active' };
    if (f.categoryId) query.categoryId = f.categoryId;
    if (f.vendorId) query.vendorId = f.vendorId;
    if (f.minPrice !== undefined || f.maxPrice !== undefined) {
      query.price = {};
      if (f.minPrice !== undefined) query.price.$gte = f.minPrice;
      if (f.maxPrice !== undefined) query.price.$lte = f.maxPrice;
    }
    if (f.q && f.q.trim()) {
      const escaped = f.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
      ];
    }
    const sort = SORT_MAP[f.sort ?? 'newest'] ?? SORT_MAP.newest;
    const { skip, limit } = pageArgs(f.page, f.limit);
    const [items, total] = await Promise.all([
      ProductModel.find(query).sort(sort).skip(skip).limit(limit).lean(),
      ProductModel.countDocuments(query),
    ]);
    return { items: toDomainList<ProductRecord>(items), total };
  }

  async findByVendor(vendorId: string, page?: number, limit?: number) {
    const { skip, limit: l } = pageArgs(page, limit);
    const [items, total] = await Promise.all([
      ProductModel.find({ vendorId }).sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
      ProductModel.countDocuments({ vendorId }),
    ]);
    return { items: toDomainList<ProductRecord>(items), total };
  }

  // ---- Ownership-scoped operations: the data-layer half of "vendor can only touch own products" ----
  async findByIdAndVendor(id: string, vendorId: string) {
    return toDomain<ProductRecord>(await ProductModel.findOne({ _id: id, vendorId }).lean());
  }

  async update(id: string, vendorId: string, patch: ProductPatch) {
    const safe: Record<string, unknown> = {};
    for (const k of PATCHABLE) if (patch[k] !== undefined) safe[k] = patch[k]; // whitelist: vendorId can never change
    const doc = await ProductModel.findOneAndUpdate({ _id: id, vendorId }, { $set: safe }, { new: true, runValidators: true }).lean();
    return toDomain<ProductRecord>(doc);
  }

  async delete(id: string, vendorId: string) {
    const res = await ProductModel.deleteOne({ _id: id, vendorId });
    return res.deletedCount === 1;
  }

  /** Atomic: only succeeds when enough stock remains. */
  async decrementStock(id: string, qty: number) {
    const res = await ProductModel.updateOne({ _id: id, stock: { $gte: qty } }, { $inc: { stock: -qty } });
    return res.modifiedCount === 1;
  }

  /** Restores stock (e.g. on order rollback or cancellation). */
  async incrementStock(id: string, qty: number) {
    const res = await ProductModel.updateOne({ _id: id }, { $inc: { stock: qty } });
    return res.modifiedCount === 1;
  }
}
