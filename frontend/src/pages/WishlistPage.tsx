import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Wishlist } from '../types';

export const WishlistPage: React.FC = () => {
  const { refreshCustomerBadges } = useAuth();
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadWishlist = useCallback(async () => {
    try {
      const data = await api.getWishlist();
      setWishlist(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const moveToCart = async (productId: string) => {
    await api.addToCart(productId, 1);
    await api.removeFromWishlist(productId);
    await Promise.all([loadWishlist(), refreshCustomerBadges()]);
    setMessage('Moved item to shopping cart!');
  };

  const remove = async (productId: string) => {
    await api.removeFromWishlist(productId);
    await Promise.all([loadWishlist(), refreshCustomerBadges()]);
  };

  const clearAll = async () => {
    await api.clearWishlist();
    await Promise.all([loadWishlist(), refreshCustomerBadges()]);
  };

  if (loading) return <div className="py-12 text-center text-sm text-slate-500">Loading wishlist...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Saved Wishlist</h1>
        {wishlist && wishlist.products.length > 0 && (
          <button onClick={clearAll} className="text-xs font-semibold text-rose-600 hover:underline">
            Clear Wishlist
          </button>
        )}
      </div>
      {message && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}

      {!wishlist || wishlist.products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-600">No items saved in your wishlist yet.</p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.products.map((p) => (
            <div key={p.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
              <Link to={`/products/${p.id}`} className="aspect-square overflow-hidden rounded-lg bg-slate-100">
                <img
                  src={p.images?.[0]?.url || `https://picsum.photos/seed/${p.id}/400/400`}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
              </Link>
              <Link to={`/products/${p.id}`} className="mt-3 font-semibold text-slate-900 hover:text-indigo-600">
                {p.name}
              </Link>
              <p className="text-xs text-slate-500">{p.storeName}</p>
              <p className="mt-1 text-lg font-bold text-slate-900">₹{p.price.toLocaleString('en-IN')}</p>
              <div className="mt-3 flex gap-2 pt-2">
                <button
                  onClick={() => moveToCart(p.id)}
                  disabled={p.stock === 0}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>Move to Cart</span>
                </button>
                <button
                  onClick={() => remove(p.id)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-rose-600"
                  title="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
