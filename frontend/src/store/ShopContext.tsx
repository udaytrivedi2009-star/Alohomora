
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { ReactNode } from "react";
import type { CartItem, CustomerOrder, Product } from "../types";

interface ShopContextValue {
  cart: CartItem[];
  orders: CustomerOrder[];
  wishlist: Product[];

  addToCart: (product: Product) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  placeOrder: (address: string) => CustomerOrder | null;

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

  // CART FUNCTIONS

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
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) return;

    setCart((current) =>
      current.map((item) =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((current) =>
      current.filter((item) => item.product.id !== productId)
    );
  };

  // ORDER FUNCTION

  const placeOrder = (address: string): CustomerOrder | null => {
    if (cart.length === 0) return null;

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

  // WISHLIST FUNCTIONS

  const addToWishlist = (product: Product) => {
    setWishlist((current) => {
      if (current.some((item) => item.id === product.id)) {
        return current;
      }

      return [...current, product];
    });
  };

  const removeFromWishlist = (productId: number) => {
    setWishlist((current) =>
      current.filter((item) => item.id !== productId)
    );
  };

  const isWishlisted = (productId: number) =>
    wishlist.some((item) => item.id === productId);

  // CALCULATED VALUES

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
    [cart, orders, wishlist, cartCount, cartTotal]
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
