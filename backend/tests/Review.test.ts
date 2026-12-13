import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Review } from '../src/domain/entities/Review';

describe('Review Entity', () => {
  const validProps = {
    productId: '64bf38f12a34567890abcdef',
    customerId: '64bf38f12a34567890cust01',
    rating: 4,
    title: 'Great product',
    comment: 'Works exactly as described, very happy with this purchase.',
  };

  it('creates a review with valid props and defaults', () => {
    const review = new Review(validProps);
    assert.equal(review.productId, validProps.productId);
    assert.equal(review.customerId, validProps.customerId);
    assert.equal(review.rating, 4);
    assert.equal(review.title, 'Great product');
    assert.equal(review.isVerifiedPurchase, false);
  });

  it('defaults title, comment, and isVerifiedPurchase when omitted', () => {
    const review = new Review({
      productId: validProps.productId,
      customerId: validProps.customerId,
      rating: 5,
    });
    assert.equal(review.title, '');
    assert.equal(review.comment, '');
    assert.equal(review.isVerifiedPurchase, false);
  });

  it('allows isVerifiedPurchase to be set explicitly', () => {
    const review = new Review({ ...validProps, isVerifiedPurchase: true });
    assert.equal(review.isVerifiedPurchase, true);
  });

  it('requires productId', () => {
    assert.throws(
      () => new Review({ ...validProps, productId: '' }),
      /productId is required/
    );
  });

  it('requires customerId', () => {
    assert.throws(
      () => new Review({ ...validProps, customerId: '' }),
      /customerId is required/
    );
  });

  it('validates rating is an integer between 1 and 5', () => {
    assert.throws(
      () => new Review({ ...validProps, rating: 0 }),
      /Rating must be an integer between 1 and 5/
    );
    assert.throws(
      () => new Review({ ...validProps, rating: 6 }),
      /Rating must be an integer between 1 and 5/
    );
    assert.throws(
      () => new Review({ ...validProps, rating: 3.5 }),
      /Rating must be an integer between 1 and 5/
    );
    assert.throws(
      () => new Review({ ...validProps, rating: NaN }),
      /Rating must be an integer between 1 and 5/
    );
    // Boundaries are valid
    const r1 = new Review({ ...validProps, rating: 1 });
    assert.equal(r1.rating, 1);
    const r5 = new Review({ ...validProps, rating: 5 });
    assert.equal(r5.rating, 5);
  });

  it('validates title max length 120 characters', () => {
    assert.throws(
      () => new Review({ ...validProps, title: 'A'.repeat(121) }),
      /Review title must be at most 120 characters/
    );
  });

  it('validates comment max length 2000 characters', () => {
    assert.throws(
      () => new Review({ ...validProps, comment: 'A'.repeat(2001) }),
      /Review comment must be at most 2000 characters/
    );
  });
});
