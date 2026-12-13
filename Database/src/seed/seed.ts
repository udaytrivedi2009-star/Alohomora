import bcrypt from 'bcryptjs';
import { Types } from 'mongoose';
import { connectDB, disconnectDB } from '../config/db';
import { env } from '../config/env';
import { UserModel, VendorProfileModel, CategoryModel, ProductModel, OrderModel } from '../infrastructure/database/models';

const PASSWORD = 'Password@123';
const img = (seed: string) => ({ url: `https://picsum.photos/seed/${seed}/600/600`, publicId: `seed_${seed}` });

async function seed() {
  if (env.nodeEnv === 'production') throw new Error('Refusing to seed in production');
  await connectDB();

  // 1. Clear (idempotent)
  await Promise.all([OrderModel.deleteMany({}), ProductModel.deleteMany({}), CategoryModel.deleteMany({}),
    VendorProfileModel.deleteMany({}), UserModel.deleteMany({})]);

  // 2. Users
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const mk = (name: string, email: string, role: 'admin' | 'vendor' | 'customer') => ({ name, email, role, passwordHash });
  const users = await UserModel.insertMany([
    mk('Admin User', 'admin@marketplace.com', 'admin'),
    mk('Tech Hub Owner', 'techhub@marketplace.com', 'vendor'),
    mk('Home Style Owner', 'homestyle@marketplace.com', 'vendor'),
    mk('Fashionista Owner', 'fashionista@marketplace.com', 'vendor'),
    mk('Asha Rao', 'asha@example.com', 'customer'),
    mk('Ravi Kumar', 'ravi@example.com', 'customer'),
    mk('Meena Iyer', 'meena@example.com', 'customer'),
    mk('Karthik S', 'karthik@example.com', 'customer'),
    mk('Priya N', 'priya@example.com', 'customer'),
  ]);
  const U = (email: string) => users.find((u) => u.email === email)!._id as Types.ObjectId;

  // 3. Vendor profiles (2 approved, 1 pending)
  await VendorProfileModel.insertMany([
    { userId: U('techhub@marketplace.com'), storeName: 'Tech Hub', description: 'Gadgets and accessories', phone: '+91 98450 11111', address: 'Indiranagar, Bengaluru', status: 'approved', logoUrl: 'https://picsum.photos/seed/techhub/200/200' },
    { userId: U('homestyle@marketplace.com'), storeName: 'Home Style', description: 'Home and kitchen essentials', phone: '+91 98450 22222', address: 'Koramangala, Bengaluru', status: 'approved', logoUrl: 'https://picsum.photos/seed/homestyle/200/200' },
    { userId: U('fashionista@marketplace.com'), storeName: 'Fashionista', description: 'Trendy apparel', phone: '+91 98450 33333', address: 'Jayanagar, Bengaluru', status: 'pending' },
  ]);

  // 4. Categories
  const catDefs = [['Electronics', 'electronics'], ['Home & Kitchen', 'home-kitchen'], ['Fashion', 'fashion'],
    ['Books', 'books'], ['Sports & Fitness', 'sports-fitness'], ['Beauty', 'beauty']];
  const cats = await CategoryModel.insertMany(catDefs.map(([name, slug]) => ({ name, slug })));
  const C = (slug: string) => cats.find((c) => c.slug === slug)!._id as Types.ObjectId;

  // 5. Products: [vendorEmail, categorySlug, name, price, stock, status]
  const t = 'techhub@marketplace.com', h = 'homestyle@marketplace.com', f = 'fashionista@marketplace.com';
  const defs: [string, string, string, number, number, 'active' | 'draft'][] = [
    [t, 'electronics', 'Wireless Mouse', 799, 50, 'active'],
    [t, 'electronics', 'Mechanical Keyboard', 3499, 25, 'active'],
    [t, 'electronics', 'Bluetooth Earbuds', 1999, 80, 'active'],
    [t, 'electronics', 'USB-C Fast Charger 65W', 1499, 60, 'active'],
    [t, 'electronics', '27-inch Monitor', 15999, 12, 'active'],
    [t, 'electronics', 'Portable Power Bank 20000mAh', 1799, 40, 'active'],
    [t, 'books', 'Learn MERN Stack Handbook', 599, 100, 'active'],
    [h, 'home-kitchen', 'Non-stick Frying Pan', 999, 45, 'active'],
    [h, 'home-kitchen', 'Stainless Steel Water Bottle', 449, 120, 'active'],
    [h, 'home-kitchen', 'Ceramic Dinner Set (18 pcs)', 2799, 18, 'active'],
    [h, 'home-kitchen', 'LED Desk Lamp', 899, 55, 'active'],
    [h, 'home-kitchen', 'Cotton Bedsheet Set', 1299, 30, 'active'],
    [h, 'sports-fitness', 'Yoga Mat 6mm', 699, 70, 'active'],
    [h, 'sports-fitness', 'Adjustable Dumbbell Pair', 2499, 15, 'active'],
    [h, 'beauty', 'Herbal Face Wash', 249, 150, 'active'],
    [h, 'beauty', 'Vitamin C Serum', 599, 90, 'active'],
    [f, 'fashion', 'Cotton Crew-Neck T-Shirt', 499, 200, 'draft'],
    [f, 'fashion', 'Slim Fit Denim Jeans', 1599, 80, 'draft'],
    [t, 'electronics', 'Webcam 1080p', 2199, 35, 'active'],
    [h, 'books', 'Healthy Cooking Cookbook', 449, 60, 'active'],
  ];
  const products = await ProductModel.insertMany(defs.map(([v, c, name, price, stock, status], i) => ({
    vendorId: U(v), categoryId: C(c), name, price, stock, status,
    description: `${name}: quality product sold on the marketplace.`,
    images: [img(`p${i + 1}a`), img(`p${i + 1}b`)],
    ratingAvg: status === 'active' ? 3.5 + (i % 4) * 0.4 : 0, ratingCount: status === 'active' ? 5 + i : 0,
  })));
  const P = (name: string) => products.find((p) => p.name === name)!;
  const line = (name: string, qty: number, itemStatus = 'pending') => {
    const p = P(name);
    return { productId: p._id, vendorId: p.vendorId, name: p.name, priceAtPurchase: p.price, quantity: qty, itemStatus };
  };
  const addr = (fullName: string, city = 'Bengaluru') => ({
    fullName, phone: '+91 90000 00000', line1: '12, MG Road', city, state: 'Karnataka', postalCode: '560001', country: 'India',
  });
  const total = (items: { priceAtPurchase: number; quantity: number }[]) => items.reduce((s, i) => s + i.priceAtPurchase * i.quantity, 0);

  // 6. Orders (order 3 is multi-vendor: Tech Hub + Home Style)
  const orderDefs = [
    { c: 'asha@example.com', name: 'Asha Rao', items: [line('Wireless Mouse', 1, 'delivered'), line('Bluetooth Earbuds', 1, 'delivered')], pay: 'paid', status: 'delivered' },
    { c: 'ravi@example.com', name: 'Ravi Kumar', items: [line('Non-stick Frying Pan', 2, 'shipped')], pay: 'paid', status: 'shipped' },
    { c: 'meena@example.com', name: 'Meena Iyer', items: [line('Mechanical Keyboard', 1, 'processing'), line('LED Desk Lamp', 2, 'pending')], pay: 'paid', status: 'confirmed' },
    { c: 'karthik@example.com', name: 'Karthik S', items: [line('Yoga Mat 6mm', 1, 'cancelled')], pay: 'refunded', status: 'cancelled' },
    { c: 'priya@example.com', name: 'Priya N', items: [line('Learn MERN Stack Handbook', 3, 'pending')], pay: 'pending', status: 'pending' },
  ];
  await OrderModel.insertMany(orderDefs.map((o) => ({
    customerId: U(o.c), items: o.items, shippingAddress: addr(o.name), totalAmount: total(o.items),
    paymentStatus: o.pay, status: o.status,
  })));

  // 7. Make sure all indexes (incl. text index) exist
  await Promise.all([UserModel, VendorProfileModel, CategoryModel, ProductModel, OrderModel].map((m) => m.syncIndexes()));

  console.log('\nSeed complete:');
  console.log(`  users: ${users.length}, categories: ${cats.length}, products: ${products.length}, orders: ${orderDefs.length}`);
  console.log(`\nTest credentials (password for all: ${PASSWORD})`);
  console.log('  admin    admin@marketplace.com');
  console.log('  vendor   techhub@marketplace.com      (approved)');
  console.log('  vendor   homestyle@marketplace.com    (approved)');
  console.log('  vendor   fashionista@marketplace.com  (pending approval)');
  console.log('  customer asha@example.com, ravi@example.com, meena@example.com, karthik@example.com, priya@example.com');
  await disconnectDB();
}

seed().catch(async (e) => { console.error(e); await disconnectDB().catch(() => {}); process.exit(1); });
