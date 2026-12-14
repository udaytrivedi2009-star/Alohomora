import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { CartItem, CustomerOrder, Product } from "../types";
import { products as staticProducts } from "../data/products";
import {
  fetchLiveCart,
  fetchLiveOrders,
  fetchLiveProducts,
  fetchLiveWishlist,
  placeLiveOrder,
  syncAddToCart,
  syncAddToWishlist,
  syncRemoveFromCart,
  syncRemoveFromWishlist,
  syncUpdateCartQty,
  type ShippingDetailsInput,
} from "../api/storeApi";

interface ShopContextValue {
  catalogProducts: Product[];
  backendConnected: boolean;
  cart: CartItem[];
  orders: CustomerOrder[];
  wishlist: Product[];

  addToCart: (product: Product) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  placeOrder: (
    address: string,
    shippingDetails?: ShippingDetailsInput,
    paymentMethod?: "card" | "upi" | "cod"
  ) => Promise<CustomerOrder | null>;

  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;

  cartCount: number;
  cartTotal: number;
}

const ShopContext = createContext<ShopContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(staticProducts);
  const [backendConnected, setBackendConnected] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(
    () => readStorage("eshop-cart", [])
  );

  const [orders, setOrders] = useState<CustomerOrder[]>(
    () => readStorage("eshop-orders", [])
  );

  const [wishlist, setWishlist] = useState<Product[]>(
    () => readStorage("customer-wishlist", [])
  );

  useEffect(() => {
    localStorage.setItem("eshop-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("eshop-orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("customer-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Hydrate catalog + authenticated customer cart/wishlist/orders from backend API (with graceful local fallback)
  useEffect(() => {
    let cancelled = false;

    fetchLiveProducts().then((live) => {
      if (cancelled || !live || live.length === 0) return;
      setCatalogProducts(live);
      setBackendConnected(true);
    });

    const token = localStorage.getItem("customer-token");
    if (token) {
      Promise.all([fetchLiveCart(), fetchLiveWishlist(), fetchLiveOrders()]).then(
        ([liveCart, liveWishlist, liveOrders]) => {
          if (cancelled) return;
          if (liveCart && liveCart.length > 0) setCart(liveCart);
          if (liveWishlist && liveWishlist.length > 0) setWishlist(liveWishlist);
          if (liveOrders && liveOrders.length > 0) setOrders(liveOrders);
        }
      );
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find(
        (item) => item.product.id === product.id
      );

      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { product, quantity: 1 }];
    });

    if (product.backendId && localStorage.getItem("customer-token")) {
      syncAddToCart(product.backendId, 1).catch(() => {});
    }
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) return;

    const target = cart.find((item) => item.product.id === productId);
    setCart((current) =>
      current.map((item) =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    );

    if (target?.product.backendId && localStorage.getItem("customer-token")) {
      syncUpdateCartQty(target.product.backendId, quantity).catch(() => {});
    }
  };

  const removeFromCart = (productId: number) => {
    const target = cart.find((item) => item.product.id === productId);
    setCart((current) =>
      current.filter((item) => item.product.id !== productId)
    );

    if (target?.product.backendId && localStorage.getItem("customer-token")) {
      syncRemoveFromCart(target.product.backendId).catch(() => {});
    }
  };

  const placeOrder = async (
    address: string,
    shippingDetails?: ShippingDetailsInput,
    paymentMethod: "card" | "upi" | "cod" = "cod"
  ): Promise<CustomerOrder | null> => {
    if (cart.length === 0) return null;

    const token = localStorage.getItem("customer-token");
    const backendItems = cart
      .filter((item) => Boolean(item.product.backendId))
      .map((item) => ({
        productId: item.product.backendId!,
        quantity: item.quantity,
      }));

    if (token && shippingDetails && backendItems.length === cart.length) {
      try {
        const created = await placeLiveOrder({
          items: backendItems,
          shippingAddress: shippingDetails,
          paymentMethod,
        });
        if (created) {
          setOrders((current) => [created, ...current]);
          setCart([]);
          return created;
        }
      } catch {
        // Fall back to local demo order if backend is unreachable
      }
    }

    const order: CustomerOrder = {
      id: `ESH${Date.now().toString().slice(-8)}`,
      date: new Date().toLocaleDateString("en-IN"),
      items: cart,
      total: cartTotal,
      status: "Placed",
      address,
    };

    setOrders((current) => [order, ...current]);
    setCart([]);

    return order;
  };

  const addToWishlist = (product: Product) => {
    setWishlist((current) => {
      if (current.some((item) => item.id === product.id)) {
        return current;
      }

      return [...current, product];
    });

    if (product.backendId && localStorage.getItem("customer-token")) {
      syncAddToWishlist(product.backendId).catch(() => {});
    }
  };

  const removeFromWishlist = (productId: number) => {
    const target = wishlist.find((item) => item.id === productId);
    setWishlist((current) =>
      current.filter((item) => item.id !== productId)
    );

    if (target?.backendId && localStorage.getItem("customer-token")) {
      syncRemoveFromWishlist(target.backendId).catch(() => {});
    }
  };

  const isWishlisted = (productId: number) =>
    wishlist.some((item) => item.id === productId);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  const value = useMemo(
    () => ({
      catalogProducts,
      backendConnected,
      cart,
      orders,
      wishlist,
      addToCart,
      updateQuantity,
      removeFromCart,
      placeOrder,
      addToWishlist,
      removeFromWishlist,
      isWishlisted,
      cartCount,
      cartTotal,
    }),
    [catalogProducts, backendConnected, cart, orders, wishlist, cartCount, cartTotal]
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error("useShop must be used inside ShopProvider");
  }

  return context;
}
