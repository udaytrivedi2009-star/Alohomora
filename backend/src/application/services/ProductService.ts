

import {
  IProductRepository,
  CreateProductDTO,
  UpdateProductDTO,
  ProductFilter,
  PaginatedProducts,
} from '../../domain/repositories/IProductRepository';

import { Product, ProductStatus } from '../../domain/entities/Product';
import { AppError } from '../errors/AppError';

import {
  IProductRepository,
  CreateProductDTO,
  UpdateProductDTO,
  ProductFilter,
  PaginatedProducts,
} from '../../domain/repositories/IProductRepository';
import { Product, ProductStatus } from '../../domain/entities/Product';
import { AppError } from '../errors/AppError';

export interface CreateProductInput {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images?: string[];
  status?: ProductStatus;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  stock?: number;
  images?: string[];
  status?: ProductStatus;
}

export class ProductService {
  constructor(
    private readonly productRepository: IProductRepository
  ) {}

  /**
   * Create a product for the authenticated vendor.
   */
  async createProduct(
    vendorId: string,
    input: CreateProductInput
  ): Promise<Product> {
  constructor(private readonly productRepository: IProductRepository) {}

  /**
   * Creates a new product listing specifically associated with the authenticated vendor.
   */
  async createProduct(vendorId: string, input: CreateProductInput): Promise<Product> {
    if (!vendorId) {
      throw new AppError(400, 'Vendor ID is required');
    }

    const newProductData: CreateProductDTO = {
      name: input.name.trim(),
      description: input.description.trim(),
      price: input.price,
      category: input.category.trim(),
      stock: input.stock,
      vendorId,
      images: input.images ?? [],
      status: input.status ?? 'active',
    };

    return this.productRepository.create(newProductData);
  }

  /**
   * Get all products belonging to a vendor.
   */
  async getVendorProducts(
    vendorId: string
  ): Promise<Product[]> {
    if (!vendorId) {
      throw new AppError(400, 'Vendor ID is required');
    }

   * Retrieves all product listings belonging to a specific vendor.
   */
  async getVendorProducts(vendorId: string): Promise<Product[]> {
    if (!vendorId) {
      throw new AppError(400, 'Vendor ID is required');
    }
    return this.productRepository.findByVendorId(vendorId);
  }

  /**
   * Get a product by ID.
   */
  async getProductById(id: string): Promise<Product> {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new AppError(404, 'Product not found');
    }

   * Retrieves a single product by its unique ID.
   */
  async getProductById(id: string): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    return product;
  }

  /**
   * Update a product only if it belongs to the vendor.
   */
  async updateProduct(
    id: string,
    vendorId: string,
    input: UpdateProductInput
  ): Promise<Product> {
    const product = await this.productRepository.findById(id);

   * Updates a product listing, enforcing strict vendor ownership.
   * If the product does not belong to the requesting vendor, an authorization error is thrown.
   */
  async updateProduct(id: string, vendorId: string, input: UpdateProductInput): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new AppError(404, 'Product not found');
    }

    // Week 2: Verify vendor ownership
    if (product.vendorId !== vendorId) {
      throw new AppError(
        403,
        'Forbidden: You can only update your own product listings'
      );
    }

    const updateData: UpdateProductDTO = {};

    if (input.name !== undefined) {
      updateData.name = input.name.trim();
    }

    if (input.description !== undefined) {
      updateData.description = input.description.trim();
    }

    if (input.price !== undefined) {
      updateData.price = input.price;
    }

    if (input.category !== undefined) {
      updateData.category = input.category.trim();
    }

    if (input.stock !== undefined) {
      updateData.stock = input.stock;
    }

    if (input.images !== undefined) {
      updateData.images = input.images;
    }

    if (input.status !== undefined) {
      updateData.status = input.status;
    }

    // Week 2: Secure database-level ownership check
    const updated = await this.productRepository.updateOwned(
      id,
      vendorId,
      updateData
    );

    if (!updated) {
      throw new AppError(
        404,
        'Product not found or ownership changed'
      );
    if (product.vendorId !== vendorId) {
      throw new AppError(403, 'Forbidden: You can only update your own product listings');
    }

    const updateData: UpdateProductDTO = {};
    if (input.name !== undefined) updateData.name = input.name.trim();
    if (input.description !== undefined) updateData.description = input.description.trim();
    if (input.price !== undefined) updateData.price = input.price;
    if (input.category !== undefined) updateData.category = input.category.trim();
    if (input.stock !== undefined) updateData.stock = input.stock;
    if (input.images !== undefined) updateData.images = input.images;
    if (input.status !== undefined) updateData.status = input.status;

    const updated = await this.productRepository.update(id, updateData);
    if (!updated) {
      throw new AppError(500, 'Failed to update product');
    }

    return updated;
  }

  /**
   * Delete a product only if it belongs to the vendor.
   */
  async deleteProduct(
    id: string,
    vendorId: string
  ): Promise<void> {
    const product = await this.productRepository.findById(id);

   * Deletes a product listing, enforcing strict vendor ownership.
   * If the product does not belong to the requesting vendor, an authorization error is thrown.
   */
  async deleteProduct(id: string, vendorId: string): Promise<void> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new AppError(404, 'Product not found');
    }

    // Week 2: Verify vendor ownership
    if (product.vendorId !== vendorId) {
      throw new AppError(
        403,
        'Forbidden: You can only delete your own product listings'
      );
    }

    // Week 2: Secure database-level ownership check
    const deleted = await this.productRepository.deleteOwned(
      id,
      vendorId
    );

    if (!deleted) {
      throw new AppError(
        404,
        'Product not found or ownership changed'
      );
    }
  }

  /**
   * Get all products with optional filters.
   */
  async getAllProducts(
    filter?: ProductFilter
  ): Promise<PaginatedProducts> {
    if (product.vendorId !== vendorId) {
      throw new AppError(403, 'Forbidden: You can only delete your own product listings');
    }

    const deleted = await this.productRepository.delete(id);
    if (!deleted) {
      throw new AppError(500, 'Failed to delete product');
    }
  }

  /**
   * Retrieves all products with optional filters (e.g. for customer storefront / marketplace).
   */
  async getAllProducts(filter?: ProductFilter): Promise<PaginatedProducts> {
    return this.productRepository.findAll(filter);
  }

  /**
   * Get all distinct product categories.
   * Returns all distinct category names that exist across all products.
   */
  async getCategories(): Promise<string[]> {
    return this.productRepository.getCategories();
  }
}
