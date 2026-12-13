
import { Product, ProductStatus } from '../entities/Product';

import { Product, ProductStatus } from '../entities/Product';

export interface CreateProductDTO {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  vendorId: string;
  images?: string[];
  status?: ProductStatus;
}

export interface UpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  stock?: number;
  images?: string[];
  status?: ProductStatus;
}

export type SortableField =
  | 'price'
  | 'createdAt'
  | 'name'
  | 'stock';

export type SortOrder = 'asc' | 'desc';

export interface ProductFilter {
// ─── Advanced Filter Options ──────────────────────────────────────────────────
// Senior Dev note: Every new filter option goes here first. This interface is
// the single source of truth for what filtering is supported across the whole
// system. The repository, service, and controller all derive from this.
export type SortableField = 'price' | 'createdAt' | 'name' | 'stock';
export type SortOrder = 'asc' | 'desc';

export interface ProductFilter {
  // Basic filters (already existed)
  category?: string;
  vendorId?: string;
  status?: ProductStatus;
  search?: string;

  minPrice?: number;
  maxPrice?: number;

  sortBy?: SortableField;
  order?: SortOrder;

  // Price range filters
  minPrice?: number;
  maxPrice?: number;

  // Sorting
  sortBy?: SortableField;
  order?: SortOrder;

  // Pagination
  page?: number;
  limit?: number;
}

// ─── Paginated Result Wrapper ─────────────────────────────────────────────────
// Senior Dev note: Never just return an array for a paginated endpoint. Always
// wrap it with metadata so the frontend knows total pages, current page etc.
export interface PaginatedProducts {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IProductRepository {
  create(data: CreateProductDTO): Promise<Product>;

  findById(id: string): Promise<Product | null>;

  findByVendorId(vendorId: string): Promise<Product[]>;

  findAll(filter?: ProductFilter): Promise<PaginatedProducts>;

  update(
    id: string,
    data: UpdateProductDTO
  ): Promise<Product | null>;

  delete(id: string): Promise<boolean>;

  getCategories(): Promise<string[]>;

  // Week 2: Update only vendor-owned products
  updateOwned(
    id: string,
    vendorId: string,
    data: UpdateProductDTO
  ): Promise<Product | null>;

  // Week 2: Delete only vendor-owned products
  deleteOwned(
    id: string,
    vendorId: string
  ): Promise<boolean>;
  findById(id: string): Promise<Product | null>;
  findByVendorId(vendorId: string): Promise<Product[]>;
  findAll(filter?: ProductFilter): Promise<PaginatedProducts>;
  update(id: string, data: UpdateProductDTO): Promise<Product | null>;
  delete(id: string): Promise<boolean>;
  getCategories(): Promise<string[]>;
  decrementStock(id: string, quantity: number): Promise<boolean>;
  incrementStock(id: string, quantity: number): Promise<void>;
}
