import { Product, ProductImage, ProductRecord, ProductStatus } from '../../domain/entities/Product';
import { ICategoryRepository } from '../../domain/repositories/ICategoryRepository';
import { IProductRepository, ProductFilters, ProductPatch } from '../../domain/repositories/IProductRepository';
import { IVendorProfileRepository } from '../../domain/repositories/IVendorProfileRepository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../errors/AppError';

export interface CreateProductInput {
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  images?: ProductImage[];
  status?: ProductStatus;
}

export class ProductService {
  constructor(
    private readonly products: IProductRepository,
    private readonly vendors: IVendorProfileRepository,
    private readonly categories: ICategoryRepository
  ) {}

  async searchPublic(filters: ProductFilters) {
    const res = await this.products.search({ ...filters, status: 'active' });
    const vendorIds = Array.from(new Set(res.items.map((p) => p.vendorId)));
    const [vendorProfiles, allCategories] = await Promise.all([
      this.vendors.findByUserIds(vendorIds),
      this.categories.findAll(false),
    ]);
    const vendorMap = new Map(vendorProfiles.map((v) => [v.userId, v]));
    const catMap = new Map(allCategories.map((c) => [c.id, c]));

    return {
      total: res.total,
      page: filters.page ?? 1,
      limit: Math.min(Math.max(filters.limit ?? 20, 1), 100),
      items: res.items.map((p) => ({
        ...p,
        vendor: vendorMap.get(p.vendorId)
          ? { userId: p.vendorId, storeName: vendorMap.get(p.vendorId)!.storeName, logoUrl: vendorMap.get(p.vendorId)!.logoUrl }
          : null,
        category: catMap.get(p.categoryId)
          ? { id: catMap.get(p.categoryId)!.id, name: catMap.get(p.categoryId)!.name, slug: catMap.get(p.categoryId)!.slug }
          : null,
      })),
    };
  }

  async getPublicById(id: string) {
    const product = await this.products.findById(id);
    if (!product || product.status === 'archived') {
      throw new NotFoundError('Product not found');
    }
    const [vendor, category] = await Promise.all([
      this.vendors.findByUserId(product.vendorId),
      this.categories.findById(product.categoryId),
    ]);

    return {
      ...product,
      vendor: vendor ? { userId: vendor.userId, storeName: vendor.storeName, description: vendor.description, logoUrl: vendor.logoUrl } : null,
      category: category ? { id: category.id, name: category.name, slug: category.slug } : null,
    };
  }

  async listVendorProducts(vendorId: string, page?: number, limit?: number) {
    const res = await this.products.findByVendor(vendorId, page, limit);
    return {
      ...res,
      page: page ?? 1,
      limit: Math.min(Math.max(limit ?? 20, 1), 100),
    };
  }

  async createForVendor(vendorId: string, input: CreateProductInput): Promise<ProductRecord> {
    const approved = await this.vendors.isApproved(vendorId);
    if (!approved) {
      throw new ForbiddenError('Vendor store must be approved by an admin before adding products');
    }

    const category = await this.categories.findById(input.categoryId);
    if (!category) throw new BadRequestError('Invalid categoryId');

    let entity: Product;
    try {
      entity = new Product({
        vendorId,
        categoryId: input.categoryId,
        name: input.name,
        description: input.description,
        price: input.price,
        stock: input.stock,
        images: input.images,
        status: input.status,
      });
    } catch (err) {
      throw new BadRequestError((err as Error).message);
    }

    return this.products.create(entity);
  }

  async updateForVendor(id: string, vendorId: string, patch: ProductPatch): Promise<ProductRecord> {
    const existing = await this.products.findById(id);
    if (!existing) throw new NotFoundError('Product not found');
    if (existing.vendorId !== vendorId) {
      throw new ForbiddenError('You can only update your own products');
    }
    if (patch.categoryId) {
      const cat = await this.categories.findById(patch.categoryId);
      if (!cat) throw new BadRequestError('Invalid categoryId');
    }
    const updated = await this.products.update(id, vendorId, patch);
    if (!updated) throw new NotFoundError('Product not found');
    return updated;
  }

  async deleteForVendor(id: string, vendorId: string): Promise<void> {
    const existing = await this.products.findById(id);
    if (!existing) throw new NotFoundError('Product not found');
    if (existing.vendorId !== vendorId) {
      throw new ForbiddenError('You can only delete your own products');
    }
    const deleted = await this.products.delete(id, vendorId);
    if (!deleted) throw new NotFoundError('Product not found');
  }
}
