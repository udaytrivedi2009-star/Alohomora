import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Store, Truck } from 'lucide-react';
import { api } from '../api/client';
import { ProductCard } from '../components/ProductCard';
import type { Category, Product, VendorProfile } from '../types';

export const HomePage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    Promise.all([api.getCategories(), api.getProducts({ limit: 8, sort: 'newest' }), api.getVendors()])
      .then(([cats, prods, vends]) => {
        setCategories(cats);
        setProducts(prods.items);
        setVendors(vends);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <div className="space-y-12">
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Hero Section */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Multi-Vendor E-Commerce Marketplace</span>
          </div>
          <h1 className="text-3xl leading-tight font-extrabold sm:text-5xl">
            Shop curated products from verified independent vendors.
          </h1>
          <p className="text-base text-indigo-100 sm:text-lg">
            Discover electronics, home essentials, fashion, books, and more — checkout in one cart across multiple stores with live order tracking.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Store className="h-4 w-4" />
              <span>Sell on AxleroMart</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <Store className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Verified Multi-Vendor Stores</h3>
            <p className="text-xs text-slate-500">Every vendor store is reviewed and approved by platform admins.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Simulated Safe Checkout</h3>
            <p className="text-xs text-slate-500">Supports Card, UPI, and Cash on Delivery with instant order confirmation.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <Truck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Per-Vendor Order Tracking</h3>
            <p className="text-xs text-slate-500">Track fulfillment status across every vendor line in your order.</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
          <Link to="/products" className="text-sm font-semibold text-indigo-600 hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?categoryId=${cat.id}`}
              className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-center text-sm font-semibold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700"
            >
              <span>{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Latest Products</h2>
          <Link to="/products" className="text-sm font-semibold text-indigo-600 hover:underline">
            Browse catalogue →
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No products listed yet. Seed the database or sign in as a vendor to publish products!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} onActionMessage={showToast} />
            ))}
          </div>
        )}
      </section>

      {/* Approved Vendors */}
      {vendors.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Featured Stores</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((v) => (
              <Link
                key={v.id}
                to={`/products?vendorId=${v.userId}`}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm"
              >
                <img
                  src={v.logoUrl || `https://picsum.photos/seed/${v.storeName}/120/120`}
                  alt={v.storeName}
                  className="h-14 w-14 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-slate-900">{v.storeName}</h3>
                  <p className="line-clamp-1 text-xs text-slate-500">{v.description || 'Verified Marketplace Vendor'}</p>
                  {v.address && <p className="mt-1 text-[11px] text-slate-400">{v.address}</p>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
