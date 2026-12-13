import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { IVendorProfileRepository } from '../../domain/repositories/IVendorProfileRepository';
import { NotFoundError } from '../errors/AppError';

export class AdminService {
  constructor(
    private readonly users: IUserRepository,
    private readonly vendors: IVendorProfileRepository,
    private readonly products: IProductRepository,
    private readonly orders: IOrderRepository
  ) {}

  async listUsers(page?: number, limit?: number) {
    const res = await this.users.list(page, limit);
    return {
      ...res,
      page: page ?? 1,
      limit: Math.min(Math.max(limit ?? 20, 1), 100),
    };
  }

  async setUserActive(userId: string, isActive: boolean) {
    const updated = await this.users.setActive(userId, isActive);
    if (!updated) throw new NotFoundError('User not found');
    return updated;
  }

  async getDashboardStats() {
    const [usersRes, allVendors, productsRes, ordersRes] = await Promise.all([
      this.users.list(1, 1),
      this.vendors.listAll(),
      this.products.search({ status: 'active', page: 1, limit: 1 }),
      this.orders.listAll(1, 100),
    ]);

    const pendingVendors = allVendors.filter((v) => v.status === 'pending').length;
    const approvedVendors = allVendors.filter((v) => v.status === 'approved').length;
    const totalRevenue = ordersRes.items
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    return {
      totalUsers: usersRes.total,
      totalVendors: allVendors.length,
      pendingVendors,
      approvedVendors,
      activeProducts: productsRes.total,
      totalOrders: ordersRes.total,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
    };
  }
}
