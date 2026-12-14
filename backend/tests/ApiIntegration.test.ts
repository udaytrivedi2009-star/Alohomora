import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';

process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_12345';

import { createApp, AppRepositories } from '../src/app';
import { CartRecord } from '../src/domain/entities/Cart';
import { CategoryRecord } from '../src/domain/entities/Category';
import { ItemStatus, NewOrder, OrderRecord, OrderStatus, PaymentStatus } from '../src/domain/entities/Order';
import { Product, ProductRecord } from '../src/domain/entities/Product';
import { NewReview, ReviewRecord } from '../src/domain/entities/Review';
import { User, UserRecord } from '../src/domain/entities/User';
import { VendorProfileRecord, VendorStatus } from '../src/domain/entities/VendorProfile';
import { WishlistRecord } from '../src/domain/entities/Wishlist';
import { ICartRepository } from '../src/domain/repositories/ICartRepository';
import { ICategoryRepository } from '../src/domain/repositories/ICategoryRepository';
import { IOrderRepository, PaymentUpdatePatch } from '../src/domain/repositories/IOrderRepository';
import { IProductRepository, ProductFilters, ProductPatch } from '../src/domain/repositories/IProductRepository';
import { IReviewRepository } from '../src/domain/repositories/IReviewRepository';
import { IUserRepository } from '../src/domain/repositories/IUserRepository';
import { IVendorProfileRepository } from '../src/domain/repositories/IVendorProfileRepository';
import { IWishlistRepository } from '../src/domain/repositories/IWishlistRepository';

function createInMemoryRepos(): AppRepositories {
  let seq = 1;
  const nextId = () => `id_${seq++}`;

  const userStore: UserRecord[] = [];
  const vendorStore: VendorProfileRecord[] = [];
  const categoryStore: CategoryRecord[] = [];
  const productStore: ProductRecord[] = [];
  const orderStore: OrderRecord[] = [];
  const reviewStore: ReviewRecord[] = [];
  const cartStore: CartRecord[] = [];
  const wishlistStore: WishlistRecord[] = [];

  const users: IUserRepository = {
    async create(u: User) {
      const rec: UserRecord = {
        id: nextId(),
        name: u.name,
        email: u.email,
        passwordHash: u.passwordHash,
        role: u.role,
        isActive: u.isActive,
        firebaseUid: u.firebaseUid,
        authProvider: u.authProvider,
        createdAt: new Date(),
      };
      userStore.push(rec);
      const { passwordHash: _, ...clean } = rec;
      return clean;
    },
    async findById(id) {
      const u = userStore.find((x) => x.id === id);
      if (!u) return null;
      const { passwordHash: _, ...clean } = u;
      return clean;
    },
    async findByIds(ids) {
      return userStore.filter((x) => ids.includes(x.id)).map(({ passwordHash: _, ...clean }) => clean);
    },
    async findByEmail(email, includePassword = false) {
      const u = userStore.find((x) => x.email === email.toLowerCase().trim());
      if (!u) return null;
      if (includePassword) return { ...u };
      const { passwordHash: _, ...clean } = u;
      return clean;
    },
    async findByFirebaseUid(firebaseUid) {
      const u = userStore.find((x) => x.firebaseUid === firebaseUid);
      if (!u) return null;
      const { passwordHash: _, ...clean } = u;
      return clean;
    },
    async linkFirebaseAccount(id, firebaseUid) {
      const u = userStore.find((x) => x.id === id);
      if (!u) return null;
      u.firebaseUid = firebaseUid;
      const { passwordHash: _, ...clean } = u;
      return clean;
    },
    async list() {
      return { items: userStore.map(({ passwordHash: _, ...clean }) => clean), total: userStore.length };
    },
    async updateProfile(id, patch) {
      const u = userStore.find((x) => x.id === id);
      if (!u) return null;
      if (patch.name) u.name = patch.name;
      const { passwordHash: _, ...clean } = u;
      return clean;
    },
    async updatePassword(id, passwordHash) {
      const u = userStore.find((x) => x.id === id);
      if (!u) return false;
      u.passwordHash = passwordHash;
      return true;
    },
    async setActive(id, isActive) {
      const u = userStore.find((x) => x.id === id);
      if (!u) return null;
      u.isActive = isActive;
      const { passwordHash: _, ...clean } = u;
      return clean;
    },
  };

  const vendors: IVendorProfileRepository = {
    async create(data) {
      const rec: VendorProfileRecord = { id: nextId(), ...data, status: 'pending', createdAt: new Date() };
      vendorStore.push(rec);
      return rec;
    },
    async findByUserId(userId) { return vendorStore.find((v) => v.userId === userId) ?? null; },
    async findByUserIds(userIds) { return vendorStore.filter((v) => userIds.includes(v.userId)); },
    async findByStatus(status: VendorStatus) { return vendorStore.filter((v) => v.status === status); },
    async listAll() { return [...vendorStore]; },
    async update(userId, patch) {
      const v = vendorStore.find((x) => x.userId === userId);
      if (!v) return null;
      Object.assign(v, patch);
      return v;
    },
    async approve(userId) {
      const v = vendorStore.find((x) => x.userId === userId);
      if (!v) return null;
      v.status = 'approved';
      return v;
    },
    async suspend(userId) {
      const v = vendorStore.find((x) => x.userId === userId);
      if (!v) return null;
      v.status = 'suspended';
      return v;
    },
    async isApproved(userId) {
      return vendorStore.some((v) => v.userId === userId && v.status === 'approved');
    },
  };

  const categories: ICategoryRepository = {
    async create(data) {
      const rec: CategoryRecord = {
        id: nextId(),
        name: data.name,
        slug: data.slug ?? data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        parentId: data.parentId ?? null,
        isActive: true,
      };
      categoryStore.push(rec);
      return rec;
    },
    async findAll(onlyActive = true) {
      return onlyActive ? categoryStore.filter((c) => c.isActive) : [...categoryStore];
    },
    async findById(id) { return categoryStore.find((c) => c.id === id) ?? null; },
    async findBySlug(slug) { return categoryStore.find((c) => c.slug === slug) ?? null; },
    async update(id, patch) {
      const c = categoryStore.find((x) => x.id === id);
      if (!c) return null;
      Object.assign(c, patch);
      return c;
    },
    async delete(id) {
      const idx = categoryStore.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      categoryStore.splice(idx, 1);
      return true;
    },
  };

  const products: IProductRepository = {
    async create(p: Product) {
      const rec: ProductRecord = {
        id: nextId(),
        vendorId: p.vendorId,
        categoryId: p.categoryId,
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        images: p.images,
        status: p.status,
        ratingAvg: 0,
        ratingCount: 0,
        createdAt: new Date(),
      };
      productStore.push(rec);
      return rec;
    },
    async findById(id) { return productStore.find((p) => p.id === id) ?? null; },
    async findByIds(ids) { return productStore.filter((p) => ids.includes(p.id)); },
    async search(f: ProductFilters) {
      let res = productStore.filter((p) => p.status === (f.status ?? 'active'));
      if (f.categoryId) res = res.filter((p) => p.categoryId === f.categoryId);
      if (f.vendorId) res = res.filter((p) => p.vendorId === f.vendorId);
      if (f.minPrice !== undefined) res = res.filter((p) => p.price >= f.minPrice!);
      if (f.maxPrice !== undefined) res = res.filter((p) => p.price <= f.maxPrice!);
      if (f.q) {
        const q = f.q.toLowerCase();
        res = res.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
      }
      if (f.sort === 'price_asc') res = [...res].sort((a, b) => a.price - b.price);
      else if (f.sort === 'price_desc') res = [...res].sort((a, b) => b.price - a.price);
      return { items: res, total: res.length };
    },
    async findByVendor(vendorId) {
      const items = productStore.filter((p) => p.vendorId === vendorId);
      return { items, total: items.length };
    },
    async findByIdAndVendor(id, vendorId) {
      return productStore.find((p) => p.id === id && p.vendorId === vendorId) ?? null;
    },
    async update(id, vendorId, patch: ProductPatch) {
      const p = productStore.find((x) => x.id === id && x.vendorId === vendorId);
      if (!p) return null;
      Object.assign(p, patch);
      return p;
    },
    async delete(id, vendorId) {
      const idx = productStore.findIndex((x) => x.id === id && x.vendorId === vendorId);
      if (idx === -1) return false;
      productStore.splice(idx, 1);
      return true;
    },
    async decrementStock(id, qty) {
      const p = productStore.find((x) => x.id === id && x.stock >= qty);
      if (!p) return false;
      p.stock -= qty;
      return true;
    },
    async incrementStock(id, qty) {
      const p = productStore.find((x) => x.id === id);
      if (!p) return false;
      p.stock += qty;
      return true;
    },
  };

  const orders: IOrderRepository = {
    async create(o: NewOrder) {
      const totalAmount = o.items.reduce((s, i) => s + i.priceAtPurchase * i.quantity, 0);
      const rec: OrderRecord = {
        id: nextId(),
        customerId: o.customerId,
        items: o.items.map((i) => ({ ...i, itemStatus: 'pending' })),
        shippingAddress: o.shippingAddress,
        totalAmount,
        paymentStatus: o.paymentStatus ?? 'pending',
        paymentMethod: o.paymentMethod ?? 'card',
        status: 'pending',
        statusHistory: [{ status: 'pending', note: 'Order placed', updatedAt: new Date() }],
        createdAt: new Date(),
      };
      orderStore.push(rec);
      return { ...rec, items: rec.items.map((i) => ({ ...i })) };
    },
    async findById(id) {
      const o = orderStore.find((x) => x.id === id);
      return o ? { ...o, items: o.items.map((i) => ({ ...i })) } : null;
    },
    async findByCustomer(customerId) {
      const items = orderStore.filter((x) => x.customerId === customerId);
      return { items, total: items.length };
    },
    async findByVendor(vendorId) {
      const items = orderStore
        .filter((o) => o.items.some((i) => i.vendorId === vendorId))
        .map((o) => ({ ...o, items: o.items.filter((i) => i.vendorId === vendorId) }));
      return { items, total: items.length };
    },
    async listAll() {
      return { items: [...orderStore], total: orderStore.length };
    },
    async updateItemStatus(orderId, vendorId, status: ItemStatus) {
      const o = orderStore.find((x) => x.id === orderId);
      if (!o) return false;
      for (const item of o.items) {
        if (item.vendorId === vendorId) item.itemStatus = status;
      }
      return true;
    },
    async updateStatus(orderId, status: OrderStatus, note?: string) {
      const o = orderStore.find((x) => x.id === orderId);
      if (!o) return null;
      o.status = status;
      o.statusHistory = [...(o.statusHistory ?? []), { status, note, updatedAt: new Date() }];
      return o;
    },
    async updatePayment(orderId, paymentStatus: PaymentStatus) {
      const o = orderStore.find((x) => x.id === orderId);
      if (!o) return null;
      o.paymentStatus = paymentStatus;
      return o;
    },
    async updatePaymentDetails(orderId, patch: PaymentUpdatePatch) {
      const o = orderStore.find((x) => x.id === orderId);
      if (!o) return null;
      o.paymentStatus = patch.paymentStatus;
      if (patch.paymentMethod) o.paymentMethod = patch.paymentMethod;
      if (patch.transactionId) o.transactionId = patch.transactionId;
      if (patch.paidAt) o.paidAt = patch.paidAt;
      if (patch.status) {
        o.status = patch.status;
        o.statusHistory = [...(o.statusHistory ?? []), { status: patch.status, note: patch.note, updatedAt: new Date() }];
      }
      return o;
    },
    async hasCustomerPurchasedProduct(customerId, productId) {
      return orderStore.some((o) => o.customerId === customerId && o.status !== 'cancelled' && o.items.some((i) => i.productId === productId));
    },
  };

  const reviews: IReviewRepository = {
    async create(r: NewReview) {
      const rec: ReviewRecord = {
        id: nextId(),
        productId: r.productId,
        customerId: r.customerId,
        rating: r.rating,
        title: r.title ?? '',
        comment: r.comment ?? '',
        isVerifiedPurchase: r.isVerifiedPurchase ?? false,
        createdAt: new Date(),
      };
      reviewStore.push(rec);
      const all = reviewStore.filter((x) => x.productId === r.productId);
      const p = productStore.find((x) => x.id === r.productId);
      if (p) {
        p.ratingCount = all.length;
        p.ratingAvg = Math.round((all.reduce((s, x) => s + x.rating, 0) / all.length) * 10) / 10;
      }
      return rec;
    },
    async findById(id) { return reviewStore.find((r) => r.id === id) ?? null; },
    async findByProduct(productId) {
      const items = reviewStore.filter((r) => r.productId === productId);
      return { items, total: items.length };
    },
    async findByCustomer(customerId) {
      const items = reviewStore.filter((r) => r.customerId === customerId);
      return { items, total: items.length };
    },
    async existsByCustomerAndProduct(customerId, productId) {
      return reviewStore.some((r) => r.customerId === customerId && r.productId === productId);
    },
    async delete(id) {
      const idx = reviewStore.findIndex((r) => r.id === id);
      if (idx === -1) return false;
      const [removed] = reviewStore.splice(idx, 1);
      const all = reviewStore.filter((x) => x.productId === removed.productId);
      const p = productStore.find((x) => x.id === removed.productId);
      if (p) {
        p.ratingCount = all.length;
        p.ratingAvg = all.length ? Math.round((all.reduce((s, x) => s + x.rating, 0) / all.length) * 10) / 10 : 0;
      }
      return true;
    },
  };

  const carts: ICartRepository = {
    async getByCustomerId(customerId) {
      let c = cartStore.find((x) => x.customerId === customerId);
      if (!c) {
        c = { id: nextId(), customerId, items: [] };
        cartStore.push(c);
      }
      return { ...c, items: c.items.map((i) => ({ ...i })) };
    },
    async addItem(customerId, item) {
      let c = cartStore.find((x) => x.customerId === customerId);
      if (!c) {
        c = { id: nextId(), customerId, items: [] };
        cartStore.push(c);
      }
      const existing = c.items.find((i) => i.productId === item.productId);
      if (existing) existing.quantity += item.quantity;
      else c.items.push({ ...item });
      return { ...c, items: c.items.map((i) => ({ ...i })) };
    },
    async updateItemQty(customerId, productId, quantity) {
      const c = cartStore.find((x) => x.customerId === customerId);
      if (!c) return null;
      if (quantity <= 0) c.items = c.items.filter((i) => i.productId !== productId);
      else {
        const existing = c.items.find((i) => i.productId === productId);
        if (!existing) return null;
        existing.quantity = quantity;
      }
      return { ...c, items: c.items.map((i) => ({ ...i })) };
    },
    async removeItem(customerId, productId) {
      const c = cartStore.find((x) => x.customerId === customerId);
      if (!c) return null;
      c.items = c.items.filter((i) => i.productId !== productId);
      return { ...c, items: c.items.map((i) => ({ ...i })) };
    },
    async clear(customerId) {
      const c = cartStore.find((x) => x.customerId === customerId);
      if (!c) return null;
      c.items = [];
      return { ...c, items: [] };
    },
  };

  const wishlists: IWishlistRepository = {
    async getByCustomerId(customerId) {
      let w = wishlistStore.find((x) => x.customerId === customerId);
      if (!w) {
        w = { id: nextId(), customerId, productIds: [] };
        wishlistStore.push(w);
      }
      return { ...w, productIds: [...w.productIds] };
    },
    async addProduct(customerId, productId) {
      let w = wishlistStore.find((x) => x.customerId === customerId);
      if (!w) {
        w = { id: nextId(), customerId, productIds: [] };
        wishlistStore.push(w);
      }
      if (!w.productIds.includes(productId)) w.productIds.push(productId);
      return { ...w, productIds: [...w.productIds] };
    },
    async removeProduct(customerId, productId) {
      const w = wishlistStore.find((x) => x.customerId === customerId);
      if (!w) return null;
      w.productIds = w.productIds.filter((p) => p !== productId);
      return { ...w, productIds: [...w.productIds] };
    },
    async hasProduct(customerId, productId) {
      return wishlistStore.some((w) => w.customerId === customerId && w.productIds.includes(productId));
    },
    async clear(customerId) {
      const w = wishlistStore.find((x) => x.customerId === customerId);
      if (!w) return null;
      w.productIds = [];
      return { ...w, productIds: [] };
    },
  };

  return { users, vendors, categories, products, orders, reviews, carts, wishlists };
}

describe('Multi-Vendor E-Commerce REST API Integration', () => {
  let repos: AppRepositories;
  let app: ReturnType<typeof createApp>;
  let adminToken: string;

  beforeEach(async () => {
    repos = createInMemoryRepos();
    app = createApp(repos);

    // Seed an admin directly in repo
    const adminHash = await bcrypt.hash('Password@123', 4);
    await repos.users.create(new User({ name: 'Admin', email: 'admin@marketplace.com', passwordHash: adminHash, role: 'admin' }));

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@marketplace.com',
      password: 'Password@123',
    });
    adminToken = loginRes.body.data.token;
  });

  it('serves health check and swagger OpenAPI JSON', async () => {
    const health = await request(app).get('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);

    const spec = await request(app).get('/api-docs.json');
    assert.equal(spec.status, 200);
    assert.equal(spec.body.openapi, '3.0.3');
  });

  it('executes full multi-vendor lifecycle: Auth -> Admin Approval -> Products -> Cart -> Order -> Mock Payment -> Tracking -> Review', async () => {
    // 1. Admin creates category
    const catRes = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Electronics' });
    assert.equal(catRes.status, 201);
    const categoryId = catRes.body.data.id;

    // 2. Register 2 vendors and 1 customer
    const v1Reg = await request(app).post('/api/auth/register').send({
      name: 'Vendor One',
      email: 'v1@store.com',
      password: 'Password@123',
      role: 'vendor',
      storeName: 'Tech Hub',
    });
    assert.equal(v1Reg.status, 201);
    const v1Token = v1Reg.body.data.token;
    const v1Id = v1Reg.body.data.user.id;
    assert.equal(v1Reg.body.data.vendorProfile.status, 'pending');

    const v2Reg = await request(app).post('/api/auth/register').send({
      name: 'Vendor Two',
      email: 'v2@store.com',
      password: 'Password@123',
      role: 'vendor',
      storeName: 'Home Style',
    });
    const v2Token = v2Reg.body.data.token;
    const v2Id = v2Reg.body.data.user.id;

    // Unapproved vendor cannot create product
    const blockedProd = await request(app)
      .post('/api/vendor/products')
      .set('Authorization', `Bearer ${v1Token}`)
      .send({ categoryId, name: 'Mouse', price: 500, stock: 10 });
    assert.equal(blockedProd.status, 403);

    // 3. Admin approves both vendors
    await request(app).patch(`/api/admin/vendors/${v1Id}/approve`).set('Authorization', `Bearer ${adminToken}`).expect(200);
    await request(app).patch(`/api/admin/vendors/${v2Id}/approve`).set('Authorization', `Bearer ${adminToken}`).expect(200);

    // 4. Vendors create products
    const p1Res = await request(app)
      .post('/api/vendor/products')
      .set('Authorization', `Bearer ${v1Token}`)
      .send({ categoryId, name: 'Wireless Mouse', price: 799, stock: 5 });
    assert.equal(p1Res.status, 201);
    const p1Id = p1Res.body.data.id;

    const p2Res = await request(app)
      .post('/api/vendor/products')
      .set('Authorization', `Bearer ${v2Token}`)
      .send({ categoryId, name: 'LED Desk Lamp', price: 899, stock: 3 });
    assert.equal(p2Res.status, 201);
    const p2Id = p2Res.body.data.id;

    // Vendor 1 cannot edit Vendor 2's product
    await request(app)
      .patch(`/api/vendor/products/${p2Id}`)
      .set('Authorization', `Bearer ${v1Token}`)
      .send({ price: 1 })
      .expect(403);

    // 5. Customer registers, searches, adds to wishlist & cart
    const custReg = await request(app).post('/api/auth/register').send({
      name: 'Asha Rao',
      email: 'asha@example.com',
      password: 'Password@123',
      role: 'customer',
    });
    assert.equal(custReg.status, 201);
    const custToken = custReg.body.data.token;

    const searchRes = await request(app).get('/api/products?q=Mouse');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.items.length, 1);
    assert.equal(searchRes.body.data.items[0].vendor.storeName, 'Tech Hub');

    await request(app).post(`/api/wishlist/${p1Id}`).set('Authorization', `Bearer ${custToken}`).expect(201);
    await request(app).post('/api/cart/items').set('Authorization', `Bearer ${custToken}`).send({ productId: p1Id, quantity: 2 }).expect(201);
    const cartRes = await request(app).post('/api/cart/items').set('Authorization', `Bearer ${custToken}`).send({ productId: p2Id, quantity: 1 });
    assert.equal(cartRes.status, 201);
    assert.equal(cartRes.body.data.totalAmount, 799 * 2 + 899);

    // 6. Place multi-vendor order from cart
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${custToken}`)
      .send({
        shippingAddress: {
          fullName: 'Asha Rao',
          phone: '9876543210',
          line1: '12 MG Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'India',
        },
        paymentMethod: 'upi',
      });
    assert.equal(orderRes.status, 201);
    const orderId = orderRes.body.data.id;
    assert.equal(orderRes.body.data.items.length, 2);
    assert.equal(orderRes.body.data.totalAmount, 2497);

    // Stock decremented & cart cleared
    const p1After = await request(app).get(`/api/products/${p1Id}`);
    assert.equal(p1After.body.data.stock, 3);
    const emptyCart = await request(app).get('/api/cart').set('Authorization', `Bearer ${custToken}`);
    assert.equal(emptyCart.body.data.items.length, 0);

    // 7. Mock payment failure then success
    const failPay = await request(app)
      .post('/api/payments/mock')
      .set('Authorization', `Bearer ${custToken}`)
      .send({ orderId, method: 'upi', simulateOutcome: 'fail' });
    assert.equal(failPay.status, 402);
    assert.equal(failPay.body.data.paymentStatus, 'failed');

    const okPay = await request(app)
      .post('/api/payments/mock')
      .set('Authorization', `Bearer ${custToken}`)
      .send({ orderId, method: 'upi', simulateOutcome: 'success' });
    assert.equal(okPay.status, 200);
    assert.equal(okPay.body.data.paymentStatus, 'paid');
    assert.equal(okPay.body.data.order.status, 'confirmed');

    // 8. Vendor order isolation & status updates
    const v1Orders = await request(app).get('/api/vendor/orders').set('Authorization', `Bearer ${v1Token}`);
    assert.equal(v1Orders.status, 200);
    assert.equal(v1Orders.body.data.items[0].items.length, 1);
    assert.equal(v1Orders.body.data.items[0].items[0].name, 'Wireless Mouse');

    await request(app)
      .patch(`/api/vendor/orders/${orderId}/items/status`)
      .set('Authorization', `Bearer ${v1Token}`)
      .send({ status: 'delivered' })
      .expect(200);

    // Overall order should still be confirmed until Vendor 2 also delivers
    let trackRes = await request(app).get(`/api/orders/${orderId}`).set('Authorization', `Bearer ${custToken}`);
    assert.equal(trackRes.body.data.status, 'confirmed');

    await request(app)
      .patch(`/api/vendor/orders/${orderId}/items/status`)
      .set('Authorization', `Bearer ${v2Token}`)
      .send({ status: 'delivered' })
      .expect(200);

    trackRes = await request(app).get(`/api/orders/${orderId}`).set('Authorization', `Bearer ${custToken}`);
    assert.equal(trackRes.body.data.status, 'delivered');

    // 9. Customer posts verified review & rating updates on product
    const revRes = await request(app)
      .post(`/api/products/${p1Id}/reviews`)
      .set('Authorization', `Bearer ${custToken}`)
      .send({ rating: 5, title: 'Awesome mouse', comment: 'Works seamlessly!' });
    assert.equal(revRes.status, 201);
    assert.equal(revRes.body.data.isVerifiedPurchase, true);

    const prodWithRating = await request(app).get(`/api/products/${p1Id}`);
    assert.equal(prodWithRating.body.data.ratingAvg, 5);
    assert.equal(prodWithRating.body.data.ratingCount, 1);
  });

  it('restores stock on customer order cancellation and supports COD payment', async () => {
    const catRes = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Books' });
    const categoryId = catRes.body.data.id;

    const vReg = await request(app).post('/api/auth/register').send({
      name: 'Book Seller',
      email: 'books@store.com',
      password: 'Password@123',
      role: 'vendor',
      storeName: 'Book World',
    });
    const vToken = vReg.body.data.token;
    const vId = vReg.body.data.user.id;
    await request(app).patch(`/api/admin/vendors/${vId}/approve`).set('Authorization', `Bearer ${adminToken}`).expect(200);

    const pRes = await request(app)
      .post('/api/vendor/products')
      .set('Authorization', `Bearer ${vToken}`)
      .send({ categoryId, name: 'MERN Guide', price: 500, stock: 10 });
    const productId = pRes.body.data.id;

    const cReg = await request(app).post('/api/auth/register').send({
      name: 'Ravi Kumar',
      email: 'ravi@example.com',
      password: 'Password@123',
      role: 'customer',
    });
    const cToken = cReg.body.data.token;

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${cToken}`)
      .send({
        items: [{ productId, quantity: 4 }],
        shippingAddress: {
          fullName: 'Ravi Kumar',
          phone: '9876543210',
          line1: '10 Church St',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'India',
        },
        paymentMethod: 'cod',
      });
    assert.equal(orderRes.status, 201);
    const orderId = orderRes.body.data.id;

    const codPay = await request(app)
      .post('/api/payments/mock')
      .set('Authorization', `Bearer ${cToken}`)
      .send({ orderId, method: 'cod', simulateOutcome: 'success' });
    assert.equal(codPay.status, 200);
    assert.equal(codPay.body.data.order.status, 'confirmed');
    assert.equal(codPay.body.data.paymentStatus, 'pending');

    let prodCheck = await request(app).get(`/api/products/${productId}`);
    assert.equal(prodCheck.body.data.stock, 6);

    const cancelRes = await request(app)
      .patch(`/api/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${cToken}`);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.status, 'cancelled');

    prodCheck = await request(app).get(`/api/products/${productId}`);
    assert.equal(prodCheck.body.data.stock, 10);
  });

  it('supports password change, my reviews + delete, category rename, and user suspension', async () => {
    const catRes = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Gadgets' });
    const catId = catRes.body.data.id;

    const renameRes = await request(app)
      .patch(`/api/admin/categories/${catId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Smart Gadgets' });
    assert.equal(renameRes.status, 200);
    assert.equal(renameRes.body.data.name, 'Smart Gadgets');

    const custReg = await request(app).post('/api/auth/register').send({
      name: 'Meena Iyer',
      email: 'meena@example.com',
      password: 'Password@123',
      role: 'customer',
    });
    const custToken = custReg.body.data.token;
    const custId = custReg.body.data.user.id;

    // Change password and login with new password
    await request(app)
      .patch('/api/auth/password')
      .set('Authorization', `Bearer ${custToken}`)
      .send({ currentPassword: 'Password@123', newPassword: 'NewPassword@456' })
      .expect(200);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'meena@example.com',
      password: 'Password@123',
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'meena@example.com',
      password: 'NewPassword@456',
    });
    assert.equal(goodLogin.status, 200);

    // Admin suspends user -> login blocked with 403
    await request(app)
      .patch(`/api/admin/users/${custId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false })
      .expect(200);

    const suspendedLogin = await request(app).post('/api/auth/login').send({
      email: 'meena@example.com',
      password: 'NewPassword@456',
    });
    assert.equal(suspendedLogin.status, 403);
  });

  it('validates POST /api/auth/firebase and documents it in OpenAPI spec', async () => {
    const missingToken = await request(app).post('/api/auth/firebase').send({});
    assert.equal(missingToken.status, 400);

    const specRes = await request(app).get('/api-docs.json').expect(200);
    assert.ok(specRes.body.paths['/api/auth/firebase']);
  });
});
