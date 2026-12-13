import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { MongoProductRepository } from '../src/infrastructure/repositories/MongoProductRepository';
import { ProductModel } from '../src/infrastructure/database/models/ProductModel';

describe('MongoProductRepository (Vendor Scoped Operations)', () => {
  const repo = new MongoProductRepository();
  const originalFindOneAndUpdate = ProductModel.findOneAndUpdate;
  const originalDeleteOne = ProductModel.deleteOne;
  const originalFindOne = ProductModel.findOne;
  const originalUpdateOne = ProductModel.updateOne;

  afterEach(() => {
    ProductModel.findOneAndUpdate = originalFindOneAndUpdate;
    ProductModel.deleteOne = originalDeleteOne;
    ProductModel.findOne = originalFindOne;
    ProductModel.updateOne = originalUpdateOne;
  });

  describe('update', () => {
    it('scopes update to both _id and vendorId, and strips unwhitelisted fields like vendorId', async () => {
      let capturedFilter: any = null;
      let capturedUpdate: any = null;
      let capturedOptions: any = null;

      const mockDoc = {
        _id: '64bf38f12a34567890abcdef',
        vendorId: '64bf38f12a34567890vendor1',
        categoryId: '64bf38f12a34567890cat0001',
        name: 'Updated Product Name',
        price: 999,
        stock: 40,
        status: 'active',
      };

      ProductModel.findOneAndUpdate = ((filter: any, update: any, options: any) => {
        capturedFilter = filter;
        capturedUpdate = update;
        capturedOptions = options;
        return {
          lean: () => Promise.resolve(mockDoc),
        };
      }) as any;

      const patch: any = {
        name: 'Updated Product Name',
        price: 999,
        stock: 40,
        vendorId: '64bf38f12a34567890HACKER', // Attempting to hijack/change vendorId
        ratingAvg: 5.0, // Unwhitelisted field
      };

      const result = await repo.update('64bf38f12a34567890abcdef', '64bf38f12a34567890vendor1', patch);

      // Verify query filter strictly includes both product id AND vendorId
      assert.deepEqual(capturedFilter, {
        _id: '64bf38f12a34567890abcdef',
        vendorId: '64bf38f12a34567890vendor1',
      });

      // Verify only PATCHABLE fields were placed in $set
      assert.deepEqual(capturedUpdate, {
        $set: {
          name: 'Updated Product Name',
          price: 999,
          stock: 40,
        },
      });

      // Verify options
      assert.equal(capturedOptions.new, true);
      assert.equal(capturedOptions.runValidators, true);

      // Verify mapped result
      assert.ok(result);
      assert.equal(result.id, '64bf38f12a34567890abcdef');
      assert.equal(result.name, 'Updated Product Name');
    });

    it('returns null if the product does not belong to the requesting vendor', async () => {
      ProductModel.findOneAndUpdate = (() => {
        return {
          lean: () => Promise.resolve(null),
        };
      }) as any;

      const result = await repo.update(
        '64bf38f12a34567890abcdef',
        '64bf38f12a34567890otherVendor',
        { price: 500 }
      );

      assert.equal(result, null);
    });
  });

  describe('delete', () => {
    it('scopes deletion to both _id and vendorId and returns true on success', async () => {
      let capturedFilter: any = null;

      ProductModel.deleteOne = ((filter: any) => {
        capturedFilter = filter;
        return Promise.resolve({ acknowledged: true, deletedCount: 1 });
      }) as any;

      const result = await repo.delete('64bf38f12a34567890abcdef', '64bf38f12a34567890vendor1');

      assert.deepEqual(capturedFilter, {
        _id: '64bf38f12a34567890abcdef',
        vendorId: '64bf38f12a34567890vendor1',
      });
      assert.equal(result, true);
    });

    it('returns false when deletedCount is 0 (unauthorized vendor or non-existent product)', async () => {
      ProductModel.deleteOne = (() => {
        return Promise.resolve({ acknowledged: true, deletedCount: 0 });
      }) as any;

      const result = await repo.delete('64bf38f12a34567890abcdef', '64bf38f12a34567890otherVendor');
      assert.equal(result, false);
    });
  });

  describe('findByIdAndVendor', () => {
    it('queries using both _id and vendorId', async () => {
      let capturedFilter: any = null;
      const mockDoc = {
        _id: '64bf38f12a34567890abcdef',
        vendorId: '64bf38f12a34567890vendor1',
        name: 'My Product',
      };

      ProductModel.findOne = ((filter: any) => {
        capturedFilter = filter;
        return {
          lean: () => Promise.resolve(mockDoc),
        };
      }) as any;

      const res = await repo.findByIdAndVendor('64bf38f12a34567890abcdef', '64bf38f12a34567890vendor1');
      assert.deepEqual(capturedFilter, {
        _id: '64bf38f12a34567890abcdef',
        vendorId: '64bf38f12a34567890vendor1',
      });
      assert.ok(res);
      assert.equal(res.id, '64bf38f12a34567890abcdef');
    });
  });

  describe('decrementStock', () => {
    it('atomically decrements stock only when stock is greater than or equal to quantity', async () => {
      let capturedFilter: any = null;
      let capturedUpdate: any = null;

      ProductModel.updateOne = ((filter: any, update: any) => {
        capturedFilter = filter;
        capturedUpdate = update;
        return Promise.resolve({ acknowledged: true, modifiedCount: 1 });
      }) as any;

      const success = await repo.decrementStock('64bf38f12a34567890abcdef', 3);
      assert.deepEqual(capturedFilter, {
        _id: '64bf38f12a34567890abcdef',
        stock: { $gte: 3 },
      });
      assert.deepEqual(capturedUpdate, {
        $inc: { stock: -3 },
      });
      assert.equal(success, true);
    });

    it('returns false when insufficient stock', async () => {
      ProductModel.updateOne = (() => {
        return Promise.resolve({ acknowledged: true, modifiedCount: 0 });
      }) as any;

      const success = await repo.decrementStock('64bf38f12a34567890abcdef', 100);
      assert.equal(success, false);
    });
  });
});
