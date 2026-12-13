import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Edit3, FolderPlus, ShieldCheck, ShoppingBag, Store, Trash2, Users, X } from 'lucide-react';
import { api } from '../api/client';
import type { Category, Order, OrderStatus, User, VendorProfile, VendorStatus } from '../types';

export const AdminPanelPage: React.FC = () => {
  const [tab, setTab] = useState<'vendors' | 'categories' | 'orders' | 'users'>('vendors');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVendors: 0,
    pendingVendors: 0,
    approvedVendors: 0,
    activeProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [vendorFilter, setVendorFilter] = useState<VendorStatus | 'all'>('all');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, v, c, o, u] = await Promise.all([
        api.getAdminStats(),
        api.getAdminVendors(),
        api.getCategories(),
        api.getAdminOrders(),
        api.getAdminUsers(),
      ]);
      setStats(s);
      setVendors(v);
      setCategories(c);
      setOrders(o.items);
      setUsers(u.items);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleApproveVendor = async (userId: string) => {
    setError('');
    await api.approveVendor(userId);
    setMessage('Vendor approved');
    await loadAll();
  };

  const handleSuspendVendor = async (userId: string) => {
    setError('');
    await api.suspendVendor(userId);
    setMessage('Vendor suspended');
    await loadAll();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setError('');
    try {
      await api.createCategory({ name: newCategoryName.trim() });
      setNewCategoryName('');
      setMessage('Category created');
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setError('');
    await api.deleteCategory(id);
    setMessage('Category deleted');
    await loadAll();
  };

  const handleRenameCategory = async (id: string) => {
    if (!editingCatName.trim()) return;
    setError('');
    try {
      await api.updateCategory(id, { name: editingCatName.trim() });
      setEditingCatId(null);
      setEditingCatName('');
      setMessage('Category updated');
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    setError('');
    await api.updateAdminOrderStatus(orderId, status);
    setMessage(`Order updated to ${status}`);
    await loadAll();
  };

  const handleToggleUser = async (userId: string, isActive: boolean) => {
    setError('');
    await api.setUserActive(userId, !isActive);
    setMessage('User status updated');
    await loadAll();
  };

  if (loading) return <div className="py-12 text-center text-sm text-slate-500">Loading admin dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-7 w-7 text-amber-600" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Moderation Panel</h1>
          <p className="text-sm text-slate-500">Approve vendors, manage categories, oversee orders & users</p>
        </div>
      </div>

      {message && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Platform Revenue</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">₹{stats.totalRevenue.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Vendors</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totalVendors}</p>
          <p className="text-xs text-amber-600">{stats.pendingVendors} pending approval</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Active Products</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.activeProducts}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Users / Orders</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.totalUsers} / {stats.totalOrders}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'vendors' as const, label: 'Vendor Approvals', icon: Store },
          { id: 'categories' as const, label: 'Categories', icon: FolderPlus },
          { id: 'orders' as const, label: 'All Orders', icon: ShoppingBag },
          { id: 'users' as const, label: 'Users', icon: Users },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
              tab === t.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <t.icon className="h-4 w-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {tab === 'vendors' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            {(['all', 'pending', 'approved', 'suspended'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setVendorFilter(st)}
                className={`rounded-lg px-3 py-1 text-xs font-bold uppercase ${
                  vendorFilter === st ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Store Name</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendors
                .filter((v) => vendorFilter === 'all' || v.status === vendorFilter)
                .map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{v.storeName}</td>
                  <td className="px-4 py-3 text-slate-600">{v.owner?.email || v.userId}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        v.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : v.status === 'pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {v.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {v.status !== 'approved' && (
                      <button
                        onClick={() => handleApproveVendor(v.userId)}
                        className="mr-2 inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    {v.status !== 'suspended' && (
                      <button
                        onClick={() => handleSuspendVendor(v.userId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Suspend
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateCategory} className="flex max-w-md gap-2">
            <input
              type="text"
              placeholder="New Category Name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
              Add Category
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3"
              >
                {editingCatId === c.id ? (
                  <div className="flex flex-1 gap-2">
                    <input
                      type="text"
                      value={editingCatName}
                      onChange={(e) => setEditingCatName(e.target.value)}
                      className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
                    />
                    <button
                      onClick={() => handleRenameCategory(c.id)}
                      className="rounded bg-indigo-600 px-2 py-1 text-xs font-bold text-white"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-400">/{c.slug}</p>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingCatId(c.id);
                      setEditingCatName(c.name);
                    }}
                    className="rounded p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                    title="Rename category"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(c.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete category"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-mono text-xs">
                    <Link to={`/orders/${o.id}`} className="font-bold text-indigo-600 hover:underline">
                      #{o.id.slice(-8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{o.shippingAddress.fullName}</td>
                  <td className="px-4 py-3 font-semibold">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 uppercase text-xs font-semibold">{o.paymentStatus}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderStatus(o.id, e.target.value as OrderStatus)}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold"
                    >
                      {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {st.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 uppercase text-xs font-semibold">{u.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleUser(u.id, u.isActive)}
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold hover:bg-slate-50"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
