import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { IVendorProfileRepository } from '../../domain/repositories/IVendorProfileRepository';
import { IWishlistRepository } from '../../domain/repositories/IWishlistRepository';
import { NotFoundError } from '../errors/AppError';

export class WishlistService {
  constructor(
    private readonly wishlists: IWishlistRepository,
    private readonly products: IProductRepository,
    private readonly vendors: IVendorProfileRepository
  ) {}

  private async enrich(customerId: string) {
    const wishlist = await this.wishlists.getByCustomerId(customerId);
    const products = await this.products.findByIds(wishlist.productIds);
    const vendorIds = Array.from(new Set(products.map((p) => p.vendorId)));
    const vendors = await this.vendors.findByUserIds(vendorIds);
    const vendorMap = new Map(vendors.map((v) => [v.userId, v]));

    return {
      id: wishlist.id,
      customerId: wishlist.customerId,
      productIds: wishlist.productIds,
      products: products.map((p) => ({
        ...p,
        storeName: vendorMap.get(p.vendorId)?.storeName ?? 'Marketplace Vendor',
      })),
      updatedAt: wishlist.updatedAt,
    };
  }

  async getWishlist(customerId: string) {
    return this.enrich(customerId);
  }

  async addProduct(customerId: string, productId: string) {
    const product = await this.products.findById(productId);
    if (!product || product.status === 'archived') {
      throw new NotFoundError('Product not found');
    }
    await this.wishlists.addProduct(customerId, productId);
    return this.enrich(customerId);
  }

  async removeProduct(customerId: string, productId: string) {
    await this.wishlists.removeProduct(customerId, productId);
    return this.enrich(customerId);
  }

  async clearWishlist(customerId: string) {
    await this.wishlists.clear(customerId);
    return this.enrich(customerId);
  }
}
