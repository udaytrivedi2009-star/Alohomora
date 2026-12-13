import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Store, XCircle } from 'lucide-react';
import { api } from '../api/client';
import type { Order, OrderStatus } from '../types';

const STEPS: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered'];

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadOrder = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.getOrder(id);
      setOrder(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleRetryPayment = async () => {
    if (!order) return;
    setError('');
    setMessage('');
    try {
      const res = await api.processMockPayment({
        orderId: order.id,
        method: order.paymentMethod || 'card',
        simulateOutcome: 'success',
      });
      setOrder(res.order);
      setMessage(`Payment completed! Transaction ID: ${res.transactionId}`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleCancel = async () => {
    if (!order) return;
    setError('');
    try {
      const updated = await api.cancelOrder(order.id);
      setOrder(updated);
      setMessage('Order cancelled and stock restored.');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (loading) return <div className="py-12 text-center text-sm text-slate-500">Loading tracking info...</div>;
  if (!order) return <div className="py-12 text-center text-sm text-rose-600">{error || 'Order not found'}</div>;

  const activeStep = STEPS.indexOf(order.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/orders" className="text-xs font-semibold text-indigo-600 hover:underline">
            ← Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order #{order.id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-xs text-slate-500">
            Payment: <strong className="uppercase">{order.paymentStatus}</strong>
            {order.transactionId ? ` • Ref: ${order.transactionId}` : ''}
          </p>
        </div>

        <div className="flex gap-2">
          {order.status !== 'cancelled' && order.paymentStatus !== 'paid' && order.paymentMethod !== 'cod' && (
            <button
              onClick={handleRetryPayment}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <CreditCard className="h-4 w-4" />
              <span>Pay Now (Mock Success)</span>
            </button>
          )}
          {(order.status === 'pending' || order.status === 'confirmed') && (
            <button
              onClick={handleCancel}
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {message && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      {/* Visual Stepper */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-sm font-bold text-slate-900 uppercase">Order Tracking Status</h2>
        {order.status === 'cancelled' ? (
          <div className="flex items-center gap-2 text-rose-600">
            <XCircle className="h-5 w-5" />
            <span className="font-semibold">This order was cancelled.</span>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((step, idx) => {
              const reached = activeStep >= idx;
              return (
                <div key={step} className="space-y-2 text-center">
                  <div
                    className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      reached ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {reached ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <p className={`text-xs font-semibold capitalize ${reached ? 'text-indigo-700' : 'text-slate-400'}`}>
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Multi-Vendor Item Fulfillment */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Items & Vendor Fulfillment</h2>
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0"
            >
              <div>
                <Link to={`/products/${item.productId}`} className="font-semibold text-slate-900 hover:text-indigo-600">
                  {item.name}
                </Link>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Store className="h-3.5 w-3.5" />
                    {item.storeName || 'Vendor'}
                  </span>
                  <span>• Qty: {item.quantity}</span>
                  <span>• ₹{item.priceAtPurchase.toLocaleString('en-IN')} each</span>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 uppercase">
                {item.itemStatus}
              </span>
            </div>
          ))}
          <div className="flex justify-between pt-2 text-base font-bold text-slate-900">
            <span>Total Amount</span>
            <span>₹{order.totalAmount.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm">
            <h2 className="mb-2 font-bold text-slate-900">Shipping Address</h2>
            <p className="font-medium">{order.shippingAddress.fullName}</p>
            <p className="text-slate-600">{order.shippingAddress.line1}</p>
            {order.shippingAddress.line2 && <p className="text-slate-600">{order.shippingAddress.line2}</p>}
            <p className="text-slate-600">
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </p>
            <p className="text-slate-600">{order.shippingAddress.country}</p>
            <p className="mt-1 text-slate-500">Phone: {order.shippingAddress.phone}</p>
          </div>

          {order.statusHistory && order.statusHistory.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm">
              <h2 className="mb-3 font-bold text-slate-900">Tracking Timeline</h2>
              <div className="space-y-2.5">
                {order.statusHistory.map((h, i) => (
                  <div key={i} className="border-l-2 border-indigo-500 pl-3">
                    <p className="text-xs font-bold text-slate-900 uppercase">{h.status}</p>
                    {h.note && <p className="text-xs text-slate-600">{h.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
