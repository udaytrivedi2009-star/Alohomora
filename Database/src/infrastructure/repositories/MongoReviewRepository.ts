import { IReviewRepository } from '../../domain/repositories/IReviewRepository';
import { NewReview, ReviewRecord } from '../../domain/entities/Review';
import { ReviewModel } from '../database/models/ReviewModel';
import { ProductModel } from '../database/models/ProductModel';
import { pageArgs, toDomain, toDomainList } from './mapper';


export class MongoReviewRepository implements IReviewRepository {
  async create(r: NewReview): Promise<ReviewRecord> {
    const doc = await ReviewModel.create({
      productId: r.productId,
      customerId: r.customerId,
      rating: r.rating,
      title: r.title ?? '',
      comment: r.comment ?? '',
      isVerifiedPurchase: r.isVerifiedPurchase ?? false,
      
    });

    // Recalculate product rating aggregates
    const agg = await ReviewModel.aggregate([
      { $match: { productId: doc.productId } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
      
    ]);
    
    if (agg.length > 0) {
      await ProductModel.updateOne(
        { _id: doc.productId },
        { $set: { ratingAvg: Math.round(agg[0].avg * 10) / 10, ratingCount: agg[0].count } }
      );
    }

    return toDomain<ReviewRecord>(doc.toObject()) as ReviewRecord;
  }

  async findById(id: string) {
    return toDomain<ReviewRecord>(await ReviewModel.findById(id).lean());
  }

  async findByProduct(productId: string, page?: number, limit?: number) {
    const { skip, limit: l } = pageArgs(page, limit);
    const [items, total] = await Promise.all([
      ReviewModel.find({ productId }).sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
      ReviewModel.countDocuments({ productId }),
    ]);
    
    return { items: toDomainList<ReviewRecord>(items), total };
  }

  async findByCustomer(customerId: string, page?: number, limit?: number) {
    const { skip, limit: l } = pageArgs(page, limit);
    const [items, total] = await Promise.all([
      ReviewModel.find({ customerId }).sort({ createdAt: -1 }).skip(skip).limit(l).lean(),
      ReviewModel.countDocuments({ customerId }),
    ]);
    
    return { items: toDomainList<ReviewRecord>(items), total };
  }
  async existsByCustomerAndProduct(customerId: string, productId: string) {
    return (await ReviewModel.exists({ customerId, productId })) !== null;
  }
  async delete(id: string) {
    const review = await ReviewModel.findById(id).lean();
    if (!review) return false;
    await ReviewModel.deleteOne({ _id: id });

    // Recalculate product rating after deletion
    const agg = await ReviewModel.aggregate([
      { $match: { productId: review.productId } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    const ratingAvg = agg.length > 0 ? Math.round(agg[0].avg * 10) / 10 : 0;
    const ratingCount = agg.length > 0 ? agg[0].count : 0;
    await ProductModel.updateOne({ _id: review.productId }, { $set: { ratingAvg, ratingCount } });

    return true;
  }
}
