import api from "./axios";
import type { CartItem, CustomerOrder, Product } from "../types";

function hashIdToNumber(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return 100000 + (hash % 899999);
}

function mapOrderStatus(status?: string): CustomerOrder["status"] {
  switch ((status || "").toLowerCase()) {
    case "confirmed":
    case "processing":
      return "Processing";
    case "shipped":
      return "Shipped";
    case "delivered":
      return "Delivered";
    case "cancelled":
      return "Cancelled";
    default:
      return "Placed";
  }
}

export function mapBackendProduct(raw: any): Product {
  const idStr = String(raw?.id || raw?._id || "");
  const imgUrl =
    Array.isArray(raw?.images) && raw.images.length > 0
      ? raw.images[0]?.url || raw.images[0]
      : raw?.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700";

  return {
    id: hashIdToNumber(idStr),
    backendId: idStr,
    vendorId: raw?.vendorId ? String(raw.vendorId) : undefined,
    storeName: raw?.vendor?.storeName || raw?.storeName || "Alohomora Store",
    name: String(raw?.name || "Marketplace Product"),
    category:
      typeof raw?.category === "string"
        ? raw.category
        : raw?.category?.name || "General",
    price: Number(raw?.price ?? 0),
    rating: Number(raw?.ratingAvg ?? raw?.rating ?? 4.5),
    image: String(imgUrl),
    description: String(raw?.description || "Quality product on Alohomora."),
    featured: Number(raw?.ratingAvg ?? 0) >= 4,
    isNew: true,
    stock: typeof raw?.stock === "number" ? raw.stock : 20,
  };
}

export interface ShippingDetailsInput {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
}

export async function fetchLiveProducts(): Promise<Product[] | null> {
  try {
    const res = await api.get("/products", { params: { limit: 50 } });
    const data = res.data?.data ?? res.data;
    const items = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.products)
        ? data.products
        : [];
    if (items.length === 0) return null;
    return items.map(mapBackendProduct);
  } catch {
    return null;
  }
}

export async function fetchLiveCart(): Promise<CartItem[] | null> {
  try {
    const res = await api.get("/cart");
    const cart = res.data?.data ?? res.data;
    const items = Array.isArray(cart?.items) ? cart.items : [];
    return items.map((entry: any) => ({
      product: mapBackendProduct(entry.product || { id: entry.productId }),
      quantity: Number(entry.quantity || 1),
    }));
  } catch {
    return null;
  }
}

export async function syncAddToCart(productId: string, quantity = 1): Promise<void> {
  await api.post("/cart/items", { productId, quantity });
}

export async function syncUpdateCartQty(productId: string, quantity: number): Promise<void> {
  await api.patch(`/cart/items/${productId}`, { quantity });
}

export async function syncRemoveFromCart(productId: string): Promise<void> {
  await api.delete(`/cart/items/${productId}`);
}

export async function fetchLiveWishlist(): Promise<Product[] | null> {
  try {
    const res = await api.get("/wishlist");
    const wl = res.data?.data ?? res.data;
    const list = Array.isArray(wl?.products) ? wl.products : [];
    return list.map(mapBackendProduct);
  } catch {
    return null;
  }
}

export async function syncAddToWishlist(productId: string): Promise<void> {
  await api.post(`/wishlist/${productId}`);
}

export async function syncRemoveFromWishlist(productId: string): Promise<void> {
  await api.delete(`/wishlist/${productId}`);
}

export async function placeLiveOrder(payload: {
  items: Array<{ productId: string; quantity: number }>;
  shippingAddress: ShippingDetailsInput;
  paymentMethod: "card" | "upi" | "cod";
}): Promise<CustomerOrder | null> {
  const res = await api.post("/orders", {
    items: payload.items,
    shippingAddress: {
      ...payload.shippingAddress,
      country: payload.shippingAddress.country || "India",
    },
    paymentMethod: payload.paymentMethod,
  });
  const order = res.data?.data ?? res.data;
  if (!order?.id) return null;

  if (payload.paymentMethod !== "cod") {
    await api.post("/payments/mock", {
      orderId: order.id,
      method: payload.paymentMethod,
      simulateOutcome: "success",
    });
  }

  return mapBackendOrder(order);
}

export function mapBackendOrder(order: any): CustomerOrder {
  const addr = order?.shippingAddress;
  const formattedAddress =
    typeof addr === "string"
      ? addr
      : addr
        ? `${addr.fullName}, ${addr.phone}, ${addr.line1}, ${addr.city}, ${addr.state} - ${addr.postalCode}`
        : "";

  const items: CartItem[] = Array.isArray(order?.items)
    ? order.items.map((item: any) => ({
        product: {
          id: hashIdToNumber(String(item.productId || "")),
          backendId: String(item.productId || ""),
          vendorId: item.vendorId ? String(item.vendorId) : undefined,
          storeName: item.storeName,
          name: String(item.name || "Item"),
          category: "Marketplace",
          price: Number(item.priceAtPurchase ?? item.price ?? 0),
          rating: 4.5,
          image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
          description: "",
        },
        quantity: Number(item.quantity || 1),
      }))
    : [];

  return {
    id: String(order.id || order._id),
    backendId: String(order.id || order._id),
    date: order.createdAt
      ? new Date(order.createdAt).toLocaleDateString("en-IN")
      : new Date().toLocaleDateString("en-IN"),
    items,
    total: Number(order.totalAmount ?? 0),
    status: mapOrderStatus(order.status),
    address: formattedAddress,
  };
}

export async function fetchLiveOrders(): Promise<CustomerOrder[] | null> {
  try {
    const res = await api.get("/orders/my");
    const data = res.data?.data ?? res.data;
    const list = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.orders)
        ? data.orders
        : [];
    return list.map(mapBackendOrder);
  } catch {
    return null;
  }
}

