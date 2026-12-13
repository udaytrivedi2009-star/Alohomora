import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Cart, PaymentMethod } from '../types';

export const CheckoutPage: React.FC = () => {
  const { user, refreshCustomerBadges } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Shipping address
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [line1, setLine1] = useState('42 Residency Road');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [postalCode, setPostalCode] = useState('560001');
  const [country, setCountry] = useState('India');

  // Mock payment controls
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [simulateOutcome, setSimulateOutcome] = useState<'success' | 'fail'>('success');

  useEffect(() => {
    api
      .getCart()
      .then(setCart)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return;
    setError('');
    setSubmitting(true);

    try {
      const order = await api.placeOrder({
        shippingAddress: { fullName, phone, line1, line2, city, state, postalCode, country },
        paymentMethod,
      });

      await refreshCustomerBadges();

      try {
        await api.processMockPayment({
          orderId: order.id,
          method: paymentMethod,
          simulateOutcome,
        });
      } catch {
        // Even if simulated payment fails (402), navigate to Order Detail so user sees failed status & can retry payment
      }

      navigate(`/orders/${order.id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="py-12 text-center text-sm text-slate-500">Preparing checkout...</div>;
  if (!cart || cart.items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Your cart is empty. Add products before checking out.
      </div>
    );
  }

  return (
    <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <h1 className="text-2xl font-bold text-slate-900">Checkout & Mock Payment</h1>
        {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

        {/* Shipping Address */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">1. Shipping Address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Address Line 1</label>
            <input
              type="text"
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Address Line 2 (optional)</label>
            <input
              type="text"
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Postal Code"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Mock Payment Simulation */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">2. Mock Payment Simulation</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Sandbox Gateway
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { id: 'card' as const, label: 'Credit / Debit Card', icon: CreditCard },
              { id: 'upi' as const, label: 'UPI Instant Pay', icon: Smartphone },
              { id: 'cod' as const, label: 'Cash on Delivery', icon: Truck },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPaymentMethod(m.id)}
                className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm font-semibold transition ${
                  paymentMethod === m.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <m.icon className="h-4 w-4" />
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          {paymentMethod === 'card' && (
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-medium text-slate-600">Mock Card Number</label>
                <input
                  type="text"
                  defaultValue="4242 •••• •••• 4242"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                defaultValue="12/29"
                placeholder="MM/YY"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                defaultValue="424"
                placeholder="CVV"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                defaultValue={fullName}
                placeholder="Name on card"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
          )}

          {paymentMethod === 'upi' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <label className="mb-1 block text-xs font-medium text-slate-600">Mock UPI ID</label>
              <input
                type="text"
                defaultValue="customer@axleroupi"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
          )}

          {paymentMethod !== 'cod' && (
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <label className="mb-2 block text-xs font-semibold text-slate-600 uppercase">
                Simulated Gateway Outcome (for testing)
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={simulateOutcome === 'success'}
                    onChange={() => setSimulateOutcome('success')}
                  />
                  <span className="font-medium text-emerald-700">Simulate Payment Success</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={simulateOutcome === 'fail'}
                    onChange={() => setSimulateOutcome('fail')}
                  />
                  <span className="font-medium text-rose-700">Simulate Gateway Decline</span>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Multi-Vendor Summary */}
      <div className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Order Review</h2>
        <div className="max-h-72 space-y-3 overflow-y-auto border-b border-slate-200 pb-4">
          {cart.items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-2 text-sm">
              <div>
                <p className="font-medium text-slate-900">
                  {item.product.name} × {item.quantity}
                </p>
                <p className="text-xs text-slate-400">Sold by {item.product.storeName}</p>
              </div>
              <span className="font-semibold text-slate-800">₹{item.subtotal.toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-lg font-bold text-slate-900">
          <span>Total Payable</span>
          <span>₹{cart.totalAmount.toLocaleString('en-IN')}</span>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? 'Placing Order...' : 'Place Order & Pay'}
        </button>
      </div>
    </form>
  );
};
