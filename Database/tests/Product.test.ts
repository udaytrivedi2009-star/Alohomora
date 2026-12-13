import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Product, PRODUCT_STATUSES } from '../src/domain/entities/Product';

describe('Product Entity', () => {
  const validProps = {
    vendorId: '64bf38f12a34567890abcdef',
    categoryId: '64bf38f12a34567890abcdeg',
    name: 'Wireless Ergonomic Mouse',
    description: 'High precision 2.4GHz mouse',
    price: 1299,
    stock: 25,
    images: [{ url: 'https://example.com/mouse.jpg', publicId: 'img_mouse_1' }],
    status: 'active' as const,
  };

  it('creates a product with valid props', () => {
    const product = new Product(validProps);
    assert.equal(product.vendorId, validProps.vendorId);
    assert.equal(product.categoryId, validProps.categoryId);
    assert.equal(product.name, 'Wireless Ergonomic Mouse');
    assert.equal(product.description, 'High precision 2.4GHz mouse');
    assert.equal(product.price, 1299);
    assert.equal(product.stock, 25);
    assert.equal(product.status, 'active');
    assert.equal(product.images.length, 1);
  });

  it('defaults status to active and description/images when omitted', () => {
    const product = new Product({
      vendorId: validProps.vendorId,
      categoryId: validProps.categoryId,
      name: 'Basic USB Keyboard',
      price: 499,
      stock: 10,
    });
    assert.equal(product.status, 'active');
    assert.equal(product.description, '');
    assert.deepEqual(product.images, []);
  });

  it('requires vendorId and categoryId', () => {
    assert.throws(
      () => new Product({ ...validProps, vendorId: '' }),
      /vendorId is required/
    );
    assert.throws(
      () => new Product({ ...validProps, categoryId: '' }),
      /categoryId is required/
    );
  });

  it('validates name length between 2 and 120 chars', () => {
    assert.throws(
      () => new Product({ ...validProps, name: 'X' }),
      /Product name must be 2-120 characters/
    );
    assert.throws(
      () => new Product({ ...validProps, name: ' ' }),
      /Product name must be 2-120 characters/
    );
    assert.throws(
      () => new Product({ ...validProps, name: 'A'.repeat(121) }),
      /Product name must be 2-120 characters/
    );
  });

  it('validates price is a non-negative number', () => {
    assert.throws(
      () => new Product({ ...validProps, price: -10 }),
      /Price must be a number >= 0/
    );
    assert.throws(
      () => new Product({ ...validProps, price: NaN }),
      /Price must be a number >= 0/
    );
    assert.throws(
      () => new Product({ ...validProps, price: '100' as any }),
      /Price must be a number >= 0/
    );

    // Free items or zero-price allowed
    const freeItem = new Product({ ...validProps, price: 0 });
    assert.equal(freeItem.price, 0);
  });

  it('validates stock is a non-negative integer', () => {
    assert.throws(
      () => new Product({ ...validProps, stock: -1 }),
      /Stock must be an integer >= 0/
    );
    assert.throws(
      () => new Product({ ...validProps, stock: 4.5 }),
      /Stock must be an integer >= 0/
    );

    const zeroStock = new Product({ ...validProps, stock: 0 });
    assert.equal(zeroStock.stock, 0);
  });

  it('validates product status enum', () => {
    assert.throws(
      () => new Product({ ...validProps, status: 'discontinued' as any }),
      /Invalid status: discontinued/
    );
  });

  it('validates image URLs must begin with http:// or https://', () => {
    assert.throws(
      () => new Product({ ...validProps, images: [{ url: 'ftp://example.com/img.png' }] }),
      /Image url must start with http\(s\):\/\//
    );
    assert.throws(
      () => new Product({ ...validProps, images: [{ url: 'data:image/png;base64,123' }] }),
      /Image url must start with http\(s\):\/\//
    );
  });
});
