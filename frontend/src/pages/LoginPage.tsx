import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Customer (Asha)', email: 'asha@example.com', password: 'Password@123' },
  { label: 'Vendor (Tech Hub - Approved)', email: 'techhub@marketplace.com', password: 'Password@123' },
  { label: 'Vendor (Home Style - Approved)', email: 'homestyle@marketplace.com', password: 'Password@123' },
  { label: 'Vendor (Fashionista - Pending)', email: 'fashionista@marketplace.com', password: 'Password@123' },
  { label: 'Admin', email: 'admin@marketplace.com', password: 'Password@123' },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLogin = async (eMail: string, pwd: string) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(eMail, pwd);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'vendor') navigate('/vendor');
      else navigate('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900">Sign in to AxleroMart</h1>
        <p className="mt-1 text-sm text-slate-500">Customer, Vendor, or Admin portal</p>
      </div>

      {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="border-t border-slate-200 pt-4">
        <p className="mb-2 text-xs font-semibold text-slate-500 uppercase">Quick Demo Logins (Seeded Data)</p>
        <div className="grid gap-1.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => performLogin(acc.email, acc.password)}
              className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-1.5 text-left text-xs hover:bg-slate-50"
            >
              <span className="font-medium text-slate-800">{acc.label}</span>
              <span className="text-slate-400">{acc.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="text-center text-sm text-slate-500">
        New here?{' '}
        <Link to="/register" className="font-semibold text-indigo-600 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
};
