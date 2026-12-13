import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { User, VendorProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  vendorProfile: VendorProfile | null;
  loading: boolean;
  cartCount: number;
  wishlistIds: string[];
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'vendor';
    storeName?: string;
    description?: string;
    phone?: string;
    address?: string;
  }) => Promise<User>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  refreshCustomerBadges: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [vendorProfile, setVendorProfile] = useState<VendorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  const refreshCustomerBadges = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setCartCount(0);
      setWishlistIds([]);
      return;
    }
    try {
      const [cart, wishlist] = await Promise.all([api.getCart(), api.getWishlist()]);
      setCartCount(cart.totalQuantity);
      setWishlistIds(wishlist.productIds);
    } catch {
      // ignore if non-customer role
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setVendorProfile(null);
      setCartCount(0);
      setWishlistIds([]);
      setLoading(false);
      return;
    }
    try {
      const data = await api.getMe();
      setUser(data.user);
      setVendorProfile(data.vendorProfile);
      if (data.user.role === 'customer') {
        await refreshCustomerBadges();
      } else {
        setCartCount(0);
        setWishlistIds([]);
      }
    } catch {
      localStorage.removeItem('token');
      setUser(null);
      setVendorProfile(null);
    } finally {
      setLoading(false);
    }
  }, [refreshCustomerBadges]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem('token', res.token);
    setUser(res.user);
    setVendorProfile(res.vendorProfile);
    if (res.user.role === 'customer') {
      await refreshCustomerBadges();
    }
    return res.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'vendor';
    storeName?: string;
    description?: string;
    phone?: string;
    address?: string;
  }) => {
    const res = await api.register(payload);
    localStorage.setItem('token', res.token);
    setUser(res.user);
    setVendorProfile(res.vendorProfile);
    if (res.user.role === 'customer') {
      await refreshCustomerBadges();
    }
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setVendorProfile(null);
    setCartCount(0);
    setWishlistIds([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        vendorProfile,
        loading,
        cartCount,
        wishlistIds,
        login,
        register,
        logout,
        refreshProfile,
        refreshCustomerBadges,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
