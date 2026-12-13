export type Role = 'admin' | 'vendor' | 'customer';
export type VendorStatus = 'pending' | 'approved' | 'suspended';
export type ProductStatus = 'active' | 'draft' | 'archived';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type ItemStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type PaymentMethod = 'card' | 'upi' | 'cod';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt?: string;
}

export interface VendorProfile {
  id: string;
  userId: string;
  storeName: string;
  description?: string;
  logoUrl?: string;
  phone?: string;
  address?: string;
  status: VendorStatus;
  createdAt?: string;
  owner?: { id: string; name: string; email: string } | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  isActive: boolean;
}

export interface ProductImage {
  url: string;
  publicId?: string;
}

export interface Product {
  id: string;
  vendorId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  images: ProductImage[];
  status: ProductStatus;
  ratingAvg: number;
  ratingCount: number;
  createdAt?: string;
  vendor?: { userId: string; storeName: string; description?: string; logoUrl?: string } | null;
  category?: { id: string; name: string; slug: string } | null;
}

export interface CartItem {
  productId: string;
  quantity: number;
  subtotal: number;
  product: {
    id: string;
    name: string;
    price: number;
    stock: number;
    status: ProductStatus;
    images: ProductImage[];
    vendorId: string;
    storeName: string;
  };
}

export interface Cart {
  id: string;
  customerId: string;
  items: CartItem[];
  totalAmount: number;
  totalQuantity: number;
}

export interface Wishlist {
  id: string;
  customerId: string;
  productIds: string[];
  products: Array<Product & { storeName?: string }>;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  vendorId: string;
  storeName?: string;
  name: string;
  priceAtPurchase: number;
  quantity: number;
  itemStatus: ItemStatus;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  paidAt?: string;
  status: OrderStatus;
  statusHistory?: StatusHistoryEntry[];
  createdAt?: string;
}

export interface Review {
  id: string;
  productId: string;
  customerId: string;
  customerName?: string;
  rating: number;
  title?: string;
  comment?: string;
  isVerifiedPurchase: boolean;
  createdAt?: string;
}
