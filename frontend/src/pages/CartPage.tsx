import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingCart, Store, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Cart } from '../types';

export const CartPage: React.FC = () => {
  const { refreshCustomerBadges } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCart = useCallback(async () => {
    try {
      const data = await api.getCart();
      setCart(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const updateQty = async (productId: string, quantity: number) => {
    setError('');
    try {
      const updated = await api.updateCartQty(productId, quantity);
      setCart(updated);
      await refreshCustomerBadges();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const removeItem = async (productId: string) => {
    setError('');
    try {
      const updated = await api.removeFromCart(productId);
      setCart(updated);
      await refreshCustomerBadges();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const clearCart = async () => {
    setError('');
    try {
      const updated = await api.clearCart();
      setCart(updated);
      await refreshCustomerBadges();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (loading) return <div className="py-12 text-center text-sm text-slate-500">Loading cart...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
        {cart && cart.items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs font-semibold text-rose-600 hover:underline"
          >
            Clear Cart
          </button>
        )}
      </div>

      {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      {!cart || cart.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">Your shopping cart is empty.</p>
          <Link
            to="/products"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={item.product.images?.[0]?.url || `https://picsum.photos/seed/${item.productId}/200/200`}
                  alt={item.product.name}
                  className="h-20 w-20 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.productId}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {item.product.name}
                  </Link>
                  <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <Store className="h-3.5 w-3.5" />
                    <span>{item.product.storeName}</span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-800">
                    ₹{item.product.price.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-slate-200">
                    <button
                      onClick={() => updateQty(item.productId, item.quantity - 1)}
                      className="p-1.5 text-slate-600 hover:text-slate-900"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="w-24 text-right text-sm font-bold text-slate-900">
                    ₹{item.subtotal.toLocaleString('en-IN')}
                  </div>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="space-y-2 border-b border-slate-200 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items ({cart.totalQuantity})</span>
                <span>₹{cart.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-medium text-emerald-600">FREE</span>
              </div>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900">
              <span>Total</span>
              <span>₹{cart.totalAmount.toLocaleString('en-IN')}</span>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
