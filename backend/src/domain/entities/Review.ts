export interface ReviewRecord {
  id: string;
  productId: string;
  customerId: string;
  rating: number;       // 1–5
  title?: string;
  comment?: string;
  isVerifiedPurchase: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NewReview {
  productId: string;
  customerId: string;
  rating: number;
  title?: string;
  comment?: string;
  isVerifiedPurchase?: boolean;
}

const RATING_MIN = 1;
const RATING_MAX = 5;

/** Pure domain entity with validation. */
export class Review {
  public readonly productId: string;
  public readonly customerId: string;
  public readonly rating: number;
  public readonly title: string;
  public readonly comment: string;
  public readonly isVerifiedPurchase: boolean;

  constructor(props: NewReview) {
    if (!props.productId) throw new Error('productId is required');
    if (!props.customerId) throw new Error('customerId is required');
    if (
      typeof props.rating !== 'number' ||
      !Number.isInteger(props.rating) ||
      props.rating < RATING_MIN ||
      props.rating > RATING_MAX
    ) {
      throw new Error(`Rating must be an integer between ${RATING_MIN} and ${RATING_MAX}`);
    }
    const title = (props.title ?? '').trim();
    if (title.length > 120) throw new Error('Review title must be at most 120 characters');
    const comment = (props.comment ?? '').trim();
    if (comment.length > 2000) throw new Error('Review comment must be at most 2000 characters');

    this.productId = props.productId;
    this.customerId = props.customerId;
    this.rating = props.rating;
    this.title = title;
    this.comment = comment;
    this.isVerifiedPurchase = props.isVerifiedPurchase ?? false;
  }
}
