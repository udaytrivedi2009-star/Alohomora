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

export interface ProductFilter {
  category?: string;
  vendorId?: string;
  status?: ProductStatus;
  search?: string;
}

export interface IProductRepository {
  create(data: CreateProductDTO): Promise<Product>;
  findById(id: string): Promise<Product | null>;
  findByVendorId(vendorId: string): Promise<Product[]>;
  findAll(filter?: ProductFilter): Promise<Product[]>;
  update(id: string, data: UpdateProductDTO): Promise<Product | null>;
  delete(id: string): Promise<boolean>;
}
