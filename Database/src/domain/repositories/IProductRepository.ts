import { Product, ProductRecord, ProductStatus } from '../entities/Product';

export interface ProductFilters {
  q?: string;
  categoryId?: string;
  vendorId?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: ProductStatus;
  page?: number;
  limit?: number;
}

export type ProductPatch = Partial<Pick<ProductRecord,
  'name' | 'description' | 'price' | 'stock' | 'categoryId' | 'images' | 'status'>>;

export interface IProductRepository {
  create(product: Product): Promise<ProductRecord>;
  findById(id: string): Promise<ProductRecord | null>;
  /** Public catalogue search/filter (Week 3 uses this). */
  search(filters: ProductFilters): Promise<{ items: ProductRecord[]; total: number }>;
  /** Vendor dashboard list. */
  findByVendor(vendorId: string, page?: number, limit?: number): Promise<{ items: ProductRecord[]; total: number }>;
  /** Ownership-scoped reads/writes: return null/false when the product is not owned by vendorId. */
  findByIdAndVendor(id: string, vendorId: string): Promise<ProductRecord | null>;
  update(id: string, vendorId: string, patch: ProductPatch): Promise<ProductRecord | null>;
  delete(id: string, vendorId: string): Promise<boolean>;
  decrementStock(id: string, qty: number): Promise<boolean>;
}
