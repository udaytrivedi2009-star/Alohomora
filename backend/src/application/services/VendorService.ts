import { VendorProfileRecord, VendorStatus } from '../../domain/entities/VendorProfile';
import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { IVendorProfileRepository } from '../../domain/repositories/IVendorProfileRepository';
import { NotFoundError } from '../errors/AppError';

export class VendorService {
  constructor(
    private readonly vendors: IVendorProfileRepository,
    private readonly products: IProductRepository,
    private readonly orders: IOrderRepository,
    private readonly users: IUserRepository
  ) {}

  async getMyProfile(userId: string): Promise<VendorProfileRecord> {
    const profile = await this.vendors.findByUserId(userId);
    if (!profile) throw new NotFoundError('Vendor profile not found');
    return profile;
  }

  async updateMyProfile(
    userId: string,
    patch: Partial<Pick<VendorProfileRecord, 'storeName' | 'description' | 'logoUrl' | 'phone' | 'address'>>
  ): Promise<VendorProfileRecord> {
    const updated = await this.vendors.update(userId, patch);
    if (!updated) throw new NotFoundError('Vendor profile not found');
    return updated;
  }

  async getDashboardStats(userId: string) {
    const [profile, productsRes, ordersRes] = await Promise.all([
      this.getMyProfile(userId),
      this.products.findByVendor(userId, 1, 100),
      this.orders.findByVendor(userId, 1, 100),
    ]);

    const activeProducts = productsRes.items.filter((p) => p.status === 'active').length;
    const lowStockProducts = productsRes.items.filter((p) => p.stock <= 5).length;

    let totalRevenue = 0;
    let pendingItems = 0;
    for (const order of ordersRes.items) {
      if (order.status === 'cancelled') continue;
      for (const item of order.items) {
        if (item.itemStatus !== 'cancelled') {
          totalRevenue += item.priceAtPurchase * item.quantity;
        }
        if (item.itemStatus === 'pending' || item.itemStatus === 'processing') {
          pendingItems += 1;
        }
      }
    }

    return {
      profile,
      stats: {
        totalProducts: productsRes.total,
        activeProducts,
        lowStockProducts,
        totalOrders: ordersRes.total,
        pendingItems,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
      },
    };
  }

  async listPublicVendors() {
    return this.vendors.findByStatus('approved');
  }

  async listVendorsForAdmin(status?: VendorStatus) {
    const profiles = status ? await this.vendors.findByStatus(status) : await this.vendors.listAll();
    const userIds = profiles.map((p) => p.userId);
    const owners = await this.users.findByIds(userIds);
    const userMap = new Map(owners.map((u) => [u.id, u]));
    return profiles.map((p) => ({
      ...p,
      owner: userMap.get(p.userId)
        ? { id: userMap.get(p.userId)!.id, name: userMap.get(p.userId)!.name, email: userMap.get(p.userId)!.email }
        : null,
    }));
  }

  async approveVendor(userId: string) {
    const updated = await this.vendors.approve(userId);
    if (!updated) throw new NotFoundError('Vendor profile not found');
    return updated;
  }

  async suspendVendor(userId: string) {
    const updated = await this.vendors.suspend(userId);
    if (!updated) throw new NotFoundError('Vendor profile not found');
    return updated;
  }
}
