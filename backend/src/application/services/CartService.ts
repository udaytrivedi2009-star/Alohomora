import { ICartRepository } from '../../domain/repositories/ICartRepository';
import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { IVendorProfileRepository } from '../../domain/repositories/IVendorProfileRepository';
import { BadRequestError, NotFoundError } from '../errors/AppError';

export class CartService {
  constructor(
    private readonly carts: ICartRepository,
    private readonly products: IProductRepository,
    private readonly vendors: IVendorProfileRepository
  ) {}

  private async enrichCart(customerId: string) {
    const cart = await this.carts.getByCustomerId(customerId);
    const productIds = cart.items.map((i) => i.productId);
    const products = await this.products.findByIds(productIds);
    const productMap = new Map(products.map((p) => [p.id, p]));
    const vendorIds = Array.from(new Set(products.map((p) => p.vendorId)));
    const vendorProfiles = await this.vendors.findByUserIds(vendorIds);
    const vendorMap = new Map(vendorProfiles.map((v) => [v.userId, v]));

    const items = cart.items
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;
        const subtotal = Math.round(product.price * item.quantity * 100) / 100;
        return {
          productId: item.productId,
          quantity: item.quantity,
          subtotal,
          product: {
            id: product.id,
            name: product.name,
            price: product.price,
            stock: product.stock,
            status: product.status,
            images: product.images,
            vendorId: product.vendorId,
            storeName: vendorMap.get(product.vendorId)?.storeName ?? 'Marketplace Vendor',
          },
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const totalAmount = Math.round(items.reduce((sum, i) => sum + i.subtotal, 0) * 100) / 100;
    const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);

    return {
      id: cart.id,
      customerId: cart.customerId,
      items,
      totalAmount,
      totalQuantity,
      updatedAt: cart.updatedAt,
    };
  }

  async getCart(customerId: string) {
    return this.enrichCart(customerId);
  }

  async addItem(customerId: string, productId: string, quantity = 1) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new BadRequestError('Quantity must be a positive integer');
    }
    const product = await this.products.findById(productId);
    if (!product || product.status !== 'active') {
      throw new NotFoundError('Product not found or unavailable');
    }

    const existingCart = await this.carts.getByCustomerId(customerId);
    const currentQty = existingCart.items.find((i) => i.productId === productId)?.quantity ?? 0;
    if (currentQty + quantity > product.stock) {
      throw new BadRequestError(`Only ${product.stock} unit(s) available in stock`);
    }

    await this.carts.addItem(customerId, { productId, quantity });
    return this.enrichCart(customerId);
  }

  async updateItemQty(customerId: string, productId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new BadRequestError('Quantity must be an integer >= 0');
    }
    if (quantity === 0) {
      await this.carts.removeItem(customerId, productId);
      return this.enrichCart(customerId);
    }

    const product = await this.products.findById(productId);
    if (!product) throw new NotFoundError('Product not found');
    if (quantity > product.stock) {
      throw new BadRequestError(`Only ${product.stock} unit(s) available in stock`);
    }

    const updated = await this.carts.updateItemQty(customerId, productId, quantity);
    if (!updated) throw new NotFoundError('Item not found in cart');
    return this.enrichCart(customerId);
  }

  async removeItem(customerId: string, productId: string) {
    await this.carts.removeItem(customerId, productId);
    return this.enrichCart(customerId);
  }

  async clearCart(customerId: string) {
    await this.carts.clear(customerId);
    return this.enrichCart(customerId);
  }
}
