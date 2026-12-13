import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Edit3, Package, Plus, Store, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import type { Category, ItemStatus, Order, Product, ProductStatus, VendorProfile } from '../types';

export const VendorPanelPage: React.FC = () => {
  const [tab, setTab] = useState<'products' | 'orders' | 'store'>('products');
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    lowStockProducts: 0,
    totalOrders: 0,
    pendingItems: 0,
    totalRevenue: 0,
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Product Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [status, setStatus] = useState<ProductStatus>('active');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Store Form
  const [storeName, setStoreName] = useState('');
  const [storeDesc, setStoreDesc] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeAddress, setStoreAddress] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, prodRes, catRes, ordRes] = await Promise.all([
        api.getVendorDashboard(),
        api.getVendorProducts(),
        api.getCategories(),
        api.getVendorOrders(),
      ]);
      setProfile(dash.profile);
      setStats(dash.stats);
      setStoreName(dash.profile.storeName);
      setStoreDesc(dash.profile.description || '');
      setStorePhone(dash.profile.phone || '');
      setStoreAddress(dash.profile.address || '');
      setProducts(prodRes.items);
      setCategories(catRes);
      if (catRes.length > 0 && !categoryId) setCategoryId(catRes[0].id);
      setOrders(ordRes.items);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setStock('');
    setStatus('active');
    setDescription('');
    setImageUrl('');
    if (categories[0]) setCategoryId(categories[0].id);
    setShowForm(false);
  };

  const handleEditProduct = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setCategoryId(p.categoryId);
    setPrice(String(p.price));
    setStock(String(p.stock));
    setStatus(p.status);
    setDescription(p.description);
    setImageUrl(p.images?.[0]?.url || '');
    setShowForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const payload = {
      categoryId,
      name,
      description,
      price: Number(price),
      stock: Number(stock),
      status,
      images: imageUrl.trim() ? [{ url: imageUrl.trim() }] : [],
    };
    try {
      if (editingId) {
        await api.updateVendorProduct(editingId, payload);
        setMessage('Product updated successfully');
      } else {
        await api.createVendorProduct(payload);
        setMessage('Product created successfully');
      }
      resetForm();
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setError('');
    try {
      await api.deleteVendorProduct(id);
      setMessage('Product deleted');
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleItemStatusChange = async (orderId: string, nextStatus: ItemStatus) => {
    setError('');
    try {
      await api.updateVendorOrderItemStatus(orderId, nextStatus);
      setMessage(`Order item status updated to ${nextStatus}`);
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.updateVendorProfile({
        storeName,
        description: storeDesc,
        phone: storePhone || undefined,
        address: storeAddress || undefined,
      });
      setMessage('Store profile updated');
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (loading) return <div className="py-12 text-center text-sm text-slate-500">Loading vendor dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vendor Dashboard — {profile?.storeName}</h1>
          <p className="text-sm text-slate-500">Manage inventory, products, and multi-vendor order fulfillment</p>
        </div>
        {profile?.status === 'approved' ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            APPROVED STORE
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 uppercase">
            <AlertTriangle className="h-4 w-4" />
            STATUS: {profile?.status}
          </span>
        )}
      </div>

      {profile?.status !== 'approved' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Your vendor store is currently <strong>{profile?.status}</strong>. An Admin must approve your store before you can publish new products.
        </div>
      )}

      {message && <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Products</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totalProducts}</p>
          <p className="text-xs text-emerald-600">{stats.activeProducts} active</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Low Stock Alerts (≤5)</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{stats.lowStockProducts}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Vendor Orders</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totalOrders}</p>
          <p className="text-xs text-indigo-600">{stats.pendingItems} items awaiting fulfillment</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Store Revenue</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">₹{stats.totalRevenue.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'products' as const, label: 'Products & Inventory', icon: Package },
          { id: 'orders' as const, label: 'Vendor Orders', icon: Store },
          { id: 'store' as const, label: 'Store Profile', icon: Edit3 },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <t.icon className="h-4 w-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              disabled={profile?.status !== 'approved'}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:bg-slate-300"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSaveProduct} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
              <h3 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Product' : 'New Product'}</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Product Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  placeholder="Price (₹)"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  required
                  min={0}
                  step={1}
                  placeholder="Stock Quantity"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
                <input
                  type="url"
                  placeholder="Image URL (https://...)"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Product description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button type="submit" className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white">
                  {editingId ? 'Update Product' : 'Publish Product'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => {
                  const catName = categories.find((c) => c.id === p.categoryId)?.name || 'Uncategorized';
                  return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{catName}</td>
                    <td className="px-4 py-3">₹{p.price.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={async () => {
                            if (p.stock <= 0) return;
                            await api.updateVendorProduct(p.id, { stock: p.stock - 1 });
                            await loadAll();
                          }}
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-xs hover:bg-slate-100"
                          title="Decrease stock"
                        >
                          -
                        </button>
                        <span className={`min-w-6 text-center font-semibold ${p.stock <= 5 ? 'text-amber-600' : ''}`}>
                          {p.stock}
                        </span>
                        <button
                          onClick={async () => {
                            await api.updateVendorProduct(p.id, { stock: p.stock + 1 });
                            await loadAll();
                          }}
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-xs hover:bg-slate-100"
                          title="Increase stock"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleEditProduct(p)}
                        className="mr-2 rounded p-1 text-indigo-600 hover:bg-indigo-50"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                  );
                })}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      No products created yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Vendor Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No orders containing your products yet.
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <Link to={`/orders/${order.id}`} className="text-xs font-bold text-indigo-600 hover:underline">
                      Order #{order.id.slice(-8).toUpperCase()} →
                    </Link>
                    <p className="text-sm font-semibold text-slate-900">
                      Ship to: {order.shippingAddress.fullName}, {order.shippingAddress.city} ({order.shippingAddress.phone})
                    </p>
                    <p className="text-xs text-slate-500">
                      Order: <span className="font-semibold uppercase">{order.status}</span> • Payment:{' '}
                      <span className="font-semibold uppercase">{order.paymentStatus}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Update My Items:</span>
                    <select
                      value={order.items[0]?.itemStatus || 'pending'}
                      disabled={order.status === 'cancelled'}
                      onChange={(e) => handleItemStatusChange(order.id, e.target.value as ItemStatus)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
                    >
                      {(['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as ItemStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {st.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700">
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-semibold">
                        ₹{(item.priceAtPurchase * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Store Profile Tab */}
      {tab === 'store' && (
        <form onSubmit={handleSaveStore} className="max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-bold text-slate-900">Store Profile</h3>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Store Name</label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Description</label>
            <textarea
              rows={3}
              value={storeDesc}
              onChange={(e) => setStoreDesc(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
              <input
                type="text"
                value={storePhone}
                onChange={(e) => setStorePhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Address</label>
              <input
                type="text"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white">
            Save Store Profile
          </button>
        </form>
      )}
    </div>
  );
};
