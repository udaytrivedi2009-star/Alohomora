import { NewReview, ReviewRecord } from '../entities/Review';

export interface IReviewRepository {
  /** Creates a review and updates the product's ratingAvg / ratingCount atomically. */
  create(review: NewReview): Promise<ReviewRecord>;
  findById(id: string): Promise<ReviewRecord | null>;
  /** All reviews for a product, newest first. */
  findByProduct(productId: string, page?: number, limit?: number): Promise<{ items: ReviewRecord[]; total: number }>;
  /** All reviews by a customer. */
  findByCustomer(customerId: string, page?: number, limit?: number): Promise<{ items: ReviewRecord[]; total: number }>;
  /** Has this customer already reviewed this product? */
  existsByCustomerAndProduct(customerId: string, productId: string): Promise<boolean>;
  delete(id: string): Promise<boolean>;
  
}
