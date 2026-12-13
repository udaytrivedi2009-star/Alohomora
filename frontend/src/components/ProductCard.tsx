import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Store } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types';

interface Props {
  product: Product;
  onActionMessage?: (msg: string) => void;
}

export const ProductCard: React.FC<Props> = ({ product, onActionMessage }) => {
  const { user, wishlistIds, refreshCustomerBadges } = useAuth();
  const navigate = useNavigate();
  const isWishlisted = wishlistIds.includes(product.id);
  const imgUrl = product.images?.[0]?.url || `https://picsum.photos/seed/${product.id}/400/400`;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'customer') {
      onActionMessage?.('Only customer accounts can add items to cart.');
      return;
    }
    try {
      await api.addToCart(product.id, 1);
      await refreshCustomerBadges();
      onActionMessage?.(`Added "${product.name}" to cart`);
    } catch (err) {
      onActionMessage?.((err as Error).message);
    }
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'customer') return;
    try {
      if (isWishlisted) {
        await api.removeFromWishlist(product.id);
      } else {
        await api.addToWishlist(product.id);
      }
      await refreshCustomerBadges();
    } catch (err) {
      onActionMessage?.((err as Error).message);
    }
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <img
          src={imgUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {user?.role === 'customer' && (
          <button
            onClick={handleToggleWishlist}
            className={`absolute top-2.5 right-2.5 rounded-full p-2 shadow-sm transition ${
              isWishlisted ? 'bg-rose-500 text-white' : 'bg-white/90 text-slate-600 hover:text-rose-500'
            }`}
            title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        )}
        {product.stock === 0 && (
          <span className="absolute bottom-2 left-2 rounded-md bg-slate-900/80 px-2 py-0.5 text-xs font-medium text-white">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1 truncate">
            <Store className="h-3.5 w-3.5 text-indigo-500" />
            {product.vendor?.storeName || 'Verified Store'}
          </span>
          <span className="flex items-center gap-1 font-medium text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.ratingAvg ? product.ratingAvg.toFixed(1) : 'New'}
            {product.ratingCount > 0 && <span className="text-slate-400">({product.ratingCount})</span>}
          </span>
        </div>

        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
          {product.name}
        </h3>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-bold text-slate-900">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </Link>
  );
};
