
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
  category?: string;
  vendorId?: string;
  status?: ProductStatus;
  search?: string;

  minPrice?: number;
  maxPrice?: number;

  sortBy?: SortableField;
  order?: SortOrder;

  page?: number;
  limit?: number;
}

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
}
