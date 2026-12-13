import type {
  Cart,
  Category,
  ItemStatus,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  Review,
  ShippingAddress,
  User,
  VendorProfile,
  VendorStatus,
  Wishlist,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  status: number;
  data?: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(json?.message || `Request failed (${res.status})`, res.status, json);
  }
  return json.data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: User; vendorProfile: VendorProfile | null }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'vendor';
    storeName?: string;
    description?: string;
    phone?: string;
    address?: string;
  }) =>
    request<{ token: string; user: User; vendorProfile: VendorProfile | null }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request<{ user: User; vendorProfile: VendorProfile | null }>('/auth/me'),
  updateMe: (name: string) =>
    request<User>('/auth/me', { method: 'PATCH', body: JSON.stringify({ name }) }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>('/auth/password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // Public Catalog
  getCategories: () => request<Category[]>('/categories'),
  getVendors: () => request<VendorProfile[]>('/vendors'),
  getProducts: (params: Record<string, string | number | undefined> = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    });
    const query = qs.toString();
    return request<{ items: Product[]; total: number; page: number; limit: number }>(
      `/products${query ? `?${query}` : ''}`
    );
  },
  getProduct: (id: string) => request<Product>(`/products/${id}`),
  getProductReviews: (id: string) =>
    request<{ items: Review[]; total: number; ratingAvg: number; ratingCount: number }>(
      `/products/${id}/reviews`
    ),
  createReview: (productId: string, body: { rating: number; title?: string; comment?: string }) =>
    request<Review>(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  deleteReview: (reviewId: string) =>
    request<void>(`/reviews/${reviewId}`, { method: 'DELETE' }),
  getMyReviews: () => request<{ items: Review[]; total: number }>('/reviews/my'),

  // Cart
  getCart: () => request<Cart>('/cart'),
  addToCart: (productId: string, quantity = 1) =>
    request<Cart>('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  updateCartQty: (productId: string, quantity: number) =>
    request<Cart>(`/cart/items/${productId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
  removeFromCart: (productId: string) =>
    request<Cart>(`/cart/items/${productId}`, { method: 'DELETE' }),
  clearCart: () => request<Cart>('/cart', { method: 'DELETE' }),

  // Wishlist
  getWishlist: () => request<Wishlist>('/wishlist'),
  addToWishlist: (productId: string) => request<Wishlist>(`/wishlist/${productId}`, { method: 'POST' }),
  removeFromWishlist: (productId: string) =>
    request<Wishlist>(`/wishlist/${productId}`, { method: 'DELETE' }),
  clearWishlist: () => request<Wishlist>('/wishlist', { method: 'DELETE' }),

  // Orders & Mock Payments
  placeOrder: (payload: { shippingAddress: ShippingAddress; paymentMethod: PaymentMethod; items?: Array<{ productId: string; quantity: number }> }) =>
    request<Order>('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => request<{ items: Order[]; total: number }>('/orders/my'),
  getOrder: (id: string) => request<Order>(`/orders/${id}`),
  cancelOrder: (id: string) => request<Order>(`/orders/${id}/cancel`, { method: 'PATCH' }),
  processMockPayment: (payload: { orderId: string; method: PaymentMethod; simulateOutcome: 'success' | 'fail' }) =>
    request<{ success: boolean; transactionId: string; paymentStatus: string; message: string; order: Order }>(
      '/payments/mock',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  // Vendor Panel
  getVendorDashboard: () =>
    request<{
      profile: VendorProfile;
      stats: {
        totalProducts: number;
        activeProducts: number;
        lowStockProducts: number;
        totalOrders: number;
        pendingItems: number;
        totalRevenue: number;
      };
    }>('/vendor/dashboard'),
  updateVendorProfile: (patch: Partial<Pick<VendorProfile, 'storeName' | 'description' | 'phone' | 'address' | 'logoUrl'>>) =>
    request<VendorProfile>('/vendor/profile', { method: 'PATCH', body: JSON.stringify(patch) }),
  getVendorProducts: () => request<{ items: Product[]; total: number }>('/vendor/products'),
  createVendorProduct: (payload: {
    categoryId: string;
    name: string;
    description?: string;
    price: number;
    stock: number;
    status?: 'active' | 'draft' | 'archived';
    images?: Array<{ url: string }>;
  }) => request<Product>('/vendor/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateVendorProduct: (id: string, patch: Record<string, unknown>) =>
    request<Product>(`/vendor/products/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteVendorProduct: (id: string) =>
    request<void>(`/vendor/products/${id}`, { method: 'DELETE' }),
  getVendorOrders: () => request<{ items: Order[]; total: number }>('/vendor/orders'),
  updateVendorOrderItemStatus: (orderId: string, status: ItemStatus) =>
    request<Order>(`/vendor/orders/${orderId}/items/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Admin Panel
  getAdminStats: () =>
    request<{
      totalUsers: number;
      totalVendors: number;
      pendingVendors: number;
      approvedVendors: number;
      activeProducts: number;
      totalOrders: number;
      totalRevenue: number;
    }>('/admin/stats'),
  getAdminVendors: (status?: VendorStatus) =>
    request<VendorProfile[]>(`/admin/vendors${status ? `?status=${status}` : ''}`),
  approveVendor: (userId: string) =>
    request<VendorProfile>(`/admin/vendors/${userId}/approve`, { method: 'PATCH' }),
  suspendVendor: (userId: string) =>
    request<VendorProfile>(`/admin/vendors/${userId}/suspend`, { method: 'PATCH' }),
  getAdminUsers: () => request<{ items: User[]; total: number }>('/admin/users'),
  setUserActive: (userId: string, isActive: boolean) =>
    request<User>(`/admin/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
  createCategory: (payload: { name: string; slug?: string }) =>
    request<Category>('/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id: string, patch: Partial<Category>) =>
    request<Category>(`/admin/categories/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteCategory: (id: string) =>
    request<void>(`/admin/categories/${id}`, { method: 'DELETE' }),
  getAdminOrders: () => request<{ items: Order[]; total: number }>('/admin/orders'),
  updateAdminOrderStatus: (orderId: string, status: OrderStatus, note?: string) =>
    request<Order>(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    }),
};
