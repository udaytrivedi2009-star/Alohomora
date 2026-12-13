import { Review } from '../../domain/entities/Review';
import { Role } from '../../domain/entities/User';
import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { IReviewRepository } from '../../domain/repositories/IReviewRepository';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../errors/AppError';

export class ReviewService {
  constructor(
    private readonly reviews: IReviewRepository,
    private readonly products: IProductRepository,
    private readonly orders: IOrderRepository,
    private readonly users: IUserRepository
  ) {}

  async listByProduct(productId: string, page?: number, limit?: number) {
    const product = await this.products.findById(productId);
    if (!product) throw new NotFoundError('Product not found');

    const res = await this.reviews.findByProduct(productId, page, limit);
    const customerIds = Array.from(new Set(res.items.map((r) => r.customerId)));
    const customers = await this.users.findByIds(customerIds);
    const userMap = new Map(customers.map((u) => [u.id, u.name]));

    return {
      total: res.total,
      page: page ?? 1,
      limit: Math.min(Math.max(limit ?? 20, 1), 100),
      ratingAvg: product.ratingAvg,
      ratingCount: product.ratingCount,
      items: res.items.map((r) => ({
        ...r,
        customerName: userMap.get(r.customerId) ?? 'Customer',
      })),
    };
  }

  async createReview(
    customerId: string,
    productId: string,
    input: { rating: number; title?: string; comment?: string }
  ) {
    const product = await this.products.findById(productId);
    if (!product) throw new NotFoundError('Product not found');

    const alreadyReviewed = await this.reviews.existsByCustomerAndProduct(customerId, productId);
    if (alreadyReviewed) {
      throw new ConflictError('You have already reviewed this product');
    }

    const isVerifiedPurchase = await this.orders.hasCustomerPurchasedProduct(customerId, productId);

    let entity: Review;
    try {
      entity = new Review({
        productId,
        customerId,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        isVerifiedPurchase,
      });
    } catch (err) {
      throw new BadRequestError((err as Error).message);
    }

    const created = await this.reviews.create({
      productId: entity.productId,
      customerId: entity.customerId,
      rating: entity.rating,
      title: entity.title,
      comment: entity.comment,
      isVerifiedPurchase: entity.isVerifiedPurchase,
    });

    const user = await this.users.findById(customerId);
    return {
      ...created,
      customerName: user?.name ?? 'Customer',
    };
  }

  async listByCustomer(customerId: string, page?: number, limit?: number) {
    const res = await this.reviews.findByCustomer(customerId, page, limit);
    return {
      total: res.total,
      page: page ?? 1,
      limit: Math.min(Math.max(limit ?? 20, 1), 100),
      items: res.items,
    };
  }

  async deleteReview(reviewId: string, requesterId: string, role: Role) {
    const review = await this.reviews.findById(reviewId);
    if (!review) throw new NotFoundError('Review not found');
    if (role !== 'admin' && review.customerId !== requesterId) {
      throw new ForbiddenError('You can only delete your own reviews');
    }
    await this.reviews.delete(reviewId);
  }
}
