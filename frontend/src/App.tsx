import { useEffect, useState } from "react";

import AppRoutes from "./routes/AppRoutes";
import { ShopProvider } from "./store/ShopContext";
import { AuthProvider } from "./store/AuthContext";
import ScrollReveal from "./components/ScrollReveal";
import SplashScreen from "./components/SplashScreen";

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setSplashExiting(true);
    }, 3400);

    const removeTimer = window.setTimeout(() => {
      setShowSplash(false);
    }, 4100);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      <ScrollReveal />
      <AppRoutes />

      {showSplash && (
        <SplashScreen exiting={splashExiting} />
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <AppContent />
      </ShopProvider>
    </AuthProvider>
  );
}
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import adminIllustration from './assets/admin-illustration.png'
import './App.css'

type Role = 'Admin' | 'Vendor'
type Section = 'Dashboard' | 'Vendors' | 'Products' | 'Categories' | 'Orders' | 'Customers' | 'Reports' | 'Store Profile' | 'Settings'
type Vendor = { id: string; name: string; email: string; phone: string; status: 'Active' | 'Pending' | 'Suspended'; joined: string }
type Product = { id: string; name: string; category: string; price: number; stock: number; status: 'Active' | 'Draft' | 'Out of stock'; vendorId: string; image: string; description: string }
type Order = { id: string; customer: string; email: string; product: string; vendorId: string; quantity: number; total: number; status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'; date: string }
type Customer = { id: string; name: string; email: string; orders: number; spent: number; status: 'Active' | 'Blocked' }
type Store = { name: string; description: string; email: string; phone: string; address: string }
type DB = { vendors: Vendor[]; products: Product[]; orders: Order[]; customers: Customer[]; store: Store }

const seed: DB = {
  vendors: [
    { id: 'V-1001', name: 'Urban Trends', email: 'urban@example.com', phone: '+91 98765 43210', status: 'Active', joined: '08 Nov 2026' },
    { id: 'V-1002', name: 'Tech World', email: 'tech@example.com', phone: '+91 98765 43211', status: 'Active', joined: '06 Nov 2026' },
    { id: 'V-1003', name: 'Home Harmony', email: 'home@example.com', phone: '+91 98765 43212', status: 'Pending', joined: '04 Nov 2026' },
    { id: 'V-1004', name: 'Glow & Go', email: 'glow@example.com', phone: '+91 98765 43213', status: 'Suspended', joined: '01 Nov 2026' },
  ],
  products: [
    { id: 'P-1001', name: 'Wireless Headphones', category: 'Electronics', price: 1999, stock: 50, status: 'Active', vendorId: 'V-1002', image: '🎧', description: 'Comfortable wireless headphones with clear sound.' },
    { id: 'P-1002', name: 'Sports Shoes', category: 'Fashion', price: 2499, stock: 75, status: 'Active', vendorId: 'V-1001', image: '👟', description: 'Lightweight everyday sports shoes.' },
    { id: 'P-1003', name: 'Smart Watch', category: 'Electronics', price: 3999, stock: 40, status: 'Active', vendorId: 'V-1002', image: '⌚', description: 'Smart watch with activity tracking.' },
    { id: 'P-1004', name: 'Handbag', category: 'Fashion', price: 1799, stock: 12, status: 'Active', vendorId: 'V-1001', image: '👜', description: 'Everyday handbag.' },
    { id: 'P-1005', name: 'Table Lamp', category: 'Home & Living', price: 1299, stock: 0, status: 'Out of stock', vendorId: 'V-1003', image: '💡', description: 'Minimal table lamp for your home.' },
  ],
  orders: [
    { id: 'ORD1001', customer: 'Aarav Sharma', email: 'aarav@example.com', product: 'Sports Shoes', vendorId: 'V-1001', quantity: 1, total: 2499, status: 'Delivered', date: '06 Nov 2026' },
    { id: 'ORD1002', customer: 'Meera Iyer', email: 'meera@example.com', product: 'Wireless Headphones', vendorId: 'V-1002', quantity: 1, total: 1999, status: 'Shipped', date: '08 Nov 2026' },
    { id: 'ORD1003', customer: 'Rohan Das', email: 'rohan@example.com', product: 'Handbag', vendorId: 'V-1001', quantity: 1, total: 1799, status: 'Pending', date: '10 Nov 2026' },
    { id: 'ORD1004', customer: 'Ananya Rao', email: 'ananya@example.com', product: 'Smart Watch', vendorId: 'V-1002', quantity: 1, total: 3999, status: 'Processing', date: '12 Nov 2026' },
    { id: 'ORD1005', customer: 'Kavin Kumar', email: 'kavin@example.com', product: 'Table Lamp', vendorId: 'V-1003', quantity: 2, total: 2598, status: 'Pending', date: '13 Nov 2026' },
  ],
  customers: [
    { id: 'C-1001', name: 'Aarav Sharma', email: 'aarav@example.com', orders: 4, spent: 8490, status: 'Active' },
    { id: 'C-1002', name: 'Meera Iyer', email: 'meera@example.com', orders: 3, spent: 5999, status: 'Active' },
    { id: 'C-1003', name: 'Rohan Das', email: 'rohan@example.com', orders: 2, spent: 3298, status: 'Active' },
    { id: 'C-1004', name: 'Ananya Rao', email: 'ananya@example.com', orders: 1, spent: 3999, status: 'Active' },
  ],
  store: { name: 'Urban Trends', description: 'Everyday fashion and accessories.', email: 'urban@example.com', phone: '+91 98765 43210', address: 'Chennai, Tamil Nadu' },
}
const categories = ['Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports', 'Books']
const money = (n: number) => `₹${n.toLocaleString('en-IN')}`
const today = () => new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
function loadDB(): DB {
  try { const saved = localStorage.getItem('eshop-admin-vendor-db'); return saved ? { ...seed, ...JSON.parse(saved) as Partial<DB> } : seed } catch { return seed }
}
function App() {
  const [db, setDb] = useState<DB>(loadDB)
  const [role, setRole] = useState<Role>('Admin')
  const [logged, setLogged] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [section, setSection] = useState<Section>('Dashboard')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [modal, setModal] = useState<'product' | 'vendor' | 'category' | 'profile' | null>(null)
  const [editing, setEditing] = useState<Product | Vendor | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [imagePreview, setImagePreview] = useState('')
  const [categoryList, setCategoryList] = useState(categories)
  const [store, setStore] = useState<Store>(db.store)
  const vendorId = 'V-1001'

  useEffect(() => { localStorage.setItem('eshop-admin-vendor-db', JSON.stringify(db)) }, [db])
  useEffect(() => { setStore(db.store) }, [db.store])

  const vendorProducts = db.products.filter(p => p.vendorId === vendorId)
  const vendorOrders = db.orders.filter(o => o.vendorId === vendorId)
  const visibleProducts = role === 'Admin' ? db.products : vendorProducts
  const visibleOrders = role === 'Admin' ? db.orders : vendorOrders
  const nav: { label: Section; icon: string; admin?: boolean; vendor?: boolean }[] = [
    { label: 'Dashboard', icon: '▦' },
    { label: 'Vendors', icon: '♙', admin: true },
    { label: 'Products', icon: '▣' },
    { label: 'Categories', icon: '▤', admin: true },
    { label: 'Orders', icon: '▧' },
    { label: 'Customers', icon: '♧', admin: true },
    { label: 'Reports', icon: '▥', admin: true },
    { label: 'Store Profile', icon: '⌂', vendor: true },
    { label: 'Settings', icon: '⚙' },
  ]
  const rows = section === 'Vendors' ? db.vendors : section === 'Products' ? visibleProducts : section === 'Orders' ? visibleOrders : db.customers
  const filteredRows = useMemo(() => rows.filter((r) => {
    const value = Object.values(r).join(' ').toLowerCase()
    const matchesQuery = value.includes(query.toLowerCase())
    const status = 'status' in r ? r.status : ''
    return matchesQuery && (filter === 'All' || status === filter)
  }), [rows, query, filter])

  function login(e: FormEvent) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) { setNotice('Enter a valid email and a password with at least 6 characters.'); return }
    if (authMode === 'signup') {
      if (password !== confirmPassword) { setNotice('Passwords do not match.'); return }
      const users = JSON.parse(localStorage.getItem('eshop-demo-users') || '[]') as { email: string; password: string; role: Role }[]
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role)) { setNotice('An account with this email already exists for this role.'); return }
      users.push({ email, password, role }); localStorage.setItem('eshop-demo-users', JSON.stringify(users))
      setAuthMode('login'); setConfirmPassword(''); setNotice('Account created successfully. Please log in.'); return
    }
    setNotice(''); setLogged(true); setSection('Dashboard')
  }
  function openModal(kind: 'product' | 'vendor' | 'category' | 'profile', item?: Product | Vendor) {
    setEditing(item ?? null); setImagePreview('')
    if (kind === 'product' && item && 'price' in item) setForm({ name: item.name, category: item.category, price: String(item.price), stock: String(item.stock), vendorId: item.vendorId, description: item.description, image: item.image })
    else if (kind === 'vendor' && item && 'phone' in item) setForm({ name: item.name, email: item.email, phone: item.phone, status: item.status })
    else if (kind === 'profile') setForm({ ...db.store })
    else setForm({})
    setModal(kind)
  }
  function saveProduct(e: FormEvent) {
    e.preventDefault()
    const stock = Math.max(0, Number(form.stock || 0)), price = Math.max(0, Number(form.price || 0))
    const p: Product = { id: editing && 'price' in editing ? editing.id : `P-${Date.now()}`, name: form.name.trim(), category: form.category || 'Uncategorized', price, stock, status: stock === 0 ? 'Out of stock' : (form.status === 'Draft' ? 'Draft' : 'Active'), vendorId: role === 'Vendor' ? vendorId : (form.vendorId || db.vendors[0]?.id || vendorId), image: imagePreview || form.image || '📦', description: form.description || '' }
    setDb(d => ({ ...d, products: editing && 'price' in editing ? d.products.map(x => x.id === p.id ? p : x) : [...d.products, p] }))
    setModal(null); setNotice(editing ? 'Product updated.' : 'Product added successfully.')
  }
  function saveVendor(e: FormEvent) {
    e.preventDefault()
    const v: Vendor = { id: editing && 'phone' in editing ? editing.id : `V-${Date.now()}`, name: form.name.trim(), email: form.email.trim(), phone: form.phone || '', status: (form.status as Vendor['status']) || 'Pending', joined: editing && 'joined' in editing ? editing.joined : today() }
    setDb(d => ({ ...d, vendors: editing && 'phone' in editing ? d.vendors.map(x => x.id === v.id ? v : x) : [...d.vendors, v] }))
    setModal(null); setNotice(editing ? 'Vendor updated.' : 'Vendor added successfully.')
  }
  function deleteProduct(id: string) { if (confirm('Delete this product?')) { setDb(d => ({ ...d, products: d.products.filter(p => p.id !== id) })); setNotice('Product deleted.') } }
  function deleteVendor(id: string) { if (confirm('Delete this vendor?')) { setDb(d => ({ ...d, vendors: d.vendors.filter(v => v.id !== id) })); setNotice('Vendor deleted.') } }
  function updateOrder(id: string, status: Order['status']) { setDb(d => ({ ...d, orders: d.orders.map(o => o.id === id ? { ...o, status } : o) })); setNotice(`Order ${id} updated to ${status}.`) }
  function updateVendorStatus(id: string, status: Vendor['status']) { setDb(d => ({ ...d, vendors: d.vendors.map(v => v.id === id ? { ...v, status } : v) })) }
  function saveProfile(e: FormEvent) { e.preventDefault(); const next = { name: form.name, description: form.description, email: form.email, phone: form.phone, address: form.address }; setDb(d => ({ ...d, store: next })); setModal(null); setNotice('Store profile saved.') }
  function exportCSV() {
    const data = section === 'Orders' ? visibleOrders : section === 'Products' ? visibleProducts : db.vendors
    const headers = Object.keys(data[0] ?? { id: '', name: '' })
    const csv = [headers.join(','), ...data.map(row => headers.map(h => JSON.stringify((row as unknown as Record<string, unknown>)[h] ?? '')).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const a = document.createElement('a'); a.href = url; a.download = `${section.toLowerCase().replaceAll(' ', '-')}.csv`; a.click(); URL.revokeObjectURL(url)
  }

  if (!logged) return <div className="login-page">
    <section className="login-art"><div className="art-copy"><h1>Simplify<br/>management with<br/>our dashboard</h1><p>Manage your store easily<br/>with your {role.toLowerCase()} panel</p></div><img className="login-illustration" src={adminIllustration} alt="E-Shop admin team illustration"/></section>
    <section className="login-side"><form className="login-box" onSubmit={login}>
      <div className="logo"><span>🛒</span> E-Shop</div><h2>{authMode === 'login' ? `${role} Login` : `Create ${role} Account`}</h2><p className="login-sub">{authMode === 'login' ? 'Please login to your account' : 'Create your account to continue'}</p>
      <div className="role-switch"><button type="button" className={role==='Admin'?'selected':''} onClick={()=>setRole('Admin')}>Admin</button><button type="button" className={role==='Vendor'?'selected':''} onClick={()=>setRole('Vendor')}>Vendor</button></div>
      <label className="field"><span>✉</span><input type="email" placeholder="Email Address" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
      <label className="field"><span>🔒</span><input type={showPassword?'text':'password'} placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} minLength={6} required/><button type="button" className="show-pass" onClick={()=>setShowPassword(s=>!s)}>{showPassword?'Hide':'◉'}</button></label>
      {authMode === 'signup' && <label className="field"><span>🔒</span><input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} minLength={6} required/></label>}
      {authMode === 'login' && <button type="button" className="forgot" onClick={()=>setNotice('Password reset will be connected to the backend API.')}>Forgot password?</button>}
      <button className="yellow-btn wide">{authMode === 'login' ? 'Login' : 'Create Account'}</button>
      {authMode === 'login' && <><div className="or"><span/>OR Login With<span/></div><div className="social-row"><button type="button" onClick={()=>setNotice('Google OAuth requires backend configuration.')}>G&nbsp; Google</button><button type="button" onClick={()=>setNotice('Facebook OAuth requires backend configuration.')}>f&nbsp; Facebook</button></div></>}
      <p className="login-note">{authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}<button type="button" className="auth-link" onClick={()=>{setAuthMode(authMode==='login'?'signup':'login');setNotice('');setPassword('');setConfirmPassword('')}}>{authMode === 'login' ? 'Sign up' : 'Back to Login'}</button></p>
      {notice && <p className="login-alert">{notice}</p>}
      <small>Frontend demo only. Account details are stored in this browser, not MongoDB.</small>
    </form></section>
  </div>

  const title = role === 'Admin' ? 'Admin Panel' : 'Vendor Panel'
  const countRevenue = visibleOrders.filter(o => o.status !== 'Cancelled').reduce((sum,o)=>sum+o.total,0)
  const productCount = visibleProducts.length
  const pendingCount = visibleOrders.filter(o=>o.status==='Pending').length
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="side-logo"><span>🛒</span><div><b>E-Shop</b><small>{title.toUpperCase()}</small></div></div>
      <div className="side-role"><span className="avatar">{role==='Admin'?'A':'V'}</span><div><b>{role==='Admin'?'Administrator':store.name}</b><small>{role} account</small></div></div>
      <nav>{['OVERVIEW','MANAGE','ACCOUNT'].map(group=><div className="nav-group" key={group}><p>{group}</p>{nav.filter(n=>group==='OVERVIEW'?n.label==='Dashboard':group==='MANAGE'?(n.label!=='Dashboard'&&n.label!=='Settings'):n.label==='Settings').filter(n=>role==='Admin'?!n.vendor:n.label!=='Vendors'&&n.label!=='Categories'&&n.label!=='Customers'&&n.label!=='Reports').map(n=><button key={n.label} className={section===n.label?'nav-active':''} onClick={()=>{setSection(n.label);setQuery('');setFilter('All');setNotice('')}}><span>{n.icon}</span>{n.label}{n.label==='Orders'&&pendingCount>0&&<i>{pendingCount}</i>}</button>)}</div>)}</nav>
      <button className="logout" onClick={()=>{setLogged(false);setPassword('');setNotice('')}}>↪ <span>Logout</span></button>
    </aside>
    <main className="main">
      <header className="topbar"><div><small>Pages / </small><b>{section}</b></div><div className="top-right"><span className="today">{today()}</span><button className="bell" onClick={()=>setNotice('You are all caught up!')}>♧</button><span className="top-avatar">{role==='Admin'?'A':'V'}</span><button className="top-logout" onClick={()=>{setLogged(false);setAuthMode('login');setPassword('');setConfirmPassword('');setNotice('')}}>↪ Logout</button></div></header>
      <div className="content">
        <div className="page-heading"><div><span className="overline">WELCOME BACK, {role.toUpperCase()}</span><h1>{section==='Dashboard'?'Dashboard Overview':section}</h1><p>{section==='Dashboard'?'Here is what is happening with your marketplace today.':`Manage your ${section.toLowerCase()} in your ${role.toLowerCase()} workspace.`}</p></div>
          {section==='Products'&&<button className="yellow-btn" onClick={()=>openModal('product')}>＋ Add Product</button>}
          {section==='Vendors'&&<button className="yellow-btn" onClick={()=>openModal('vendor')}>＋ Add Vendor</button>}
          {['Products','Orders','Vendors'].includes(section)&&<button className="outline-btn" onClick={exportCSV}>↓ Export CSV</button>}
        </div>
        {notice&&<div className="notice" onClick={()=>setNotice('')}>{notice}<b>×</b></div>}
        {section==='Dashboard'&&<>
          <div className="stats">
            <Stat label="Total Products" value={String(productCount)} icon="▣" trend="Products in catalogue"/>
            <Stat label="Total Orders" value={String(visibleOrders.length)} icon="🛒" trend={`${pendingCount} pending orders`}/>
            <Stat label={role==='Admin'?'Total Vendors':'Total Revenue'} value={role==='Admin'?String(db.vendors.length):money(countRevenue)} icon={role==='Admin'?'♙':'₹'} trend={role==='Admin'?'Registered sellers':'From your orders'}/>
            <Stat label={role==='Admin'?'Total Revenue':'Active Products'} value={role==='Admin'?money(countRevenue):String(visibleProducts.filter(p=>p.status==='Active').length)} icon="↗" trend="Based on demo data"/>
          </div>
          <div className="dashboard-grid">
            <section className="panel chart-panel"><div className="panel-head"><div><h3>Sales Overview</h3><p>Order revenue snapshot</p></div><span className="tag">Last 6 months</span></div><div className="bar-chart">{[38,56,46,72,61,88].map((h,i)=><div className="bar-column" key={i}><span style={{height:`${h}%`}}/><small>{['Jun','Jul','Aug','Sep','Oct','Nov'][i]}</small></div>)}</div></section>
            <section className="panel"><div className="panel-head"><div><h3>Order Status</h3><p>Current order distribution</p></div></div><div className="status-breakdown">{(['Delivered','Shipped','Processing','Pending'] as const).map(s=><div key={s}><span className={`dot ${s.toLowerCase()}`}/><span>{s}</span><b>{visibleOrders.filter(o=>o.status===s).length}</b></div>)}</div></section>
          </div>
          <section className="panel"><div className="panel-head"><div><h3>Recent Orders</h3><p>Latest activity in your marketplace</p></div><button className="link-btn" onClick={()=>setSection('Orders')}>View all →</button></div><OrdersTable orders={visibleOrders.slice(0,4)} onStatus={updateOrder}/></section>
        </>}
        {section==='Products'&&<section className="panel"><div className="toolbar"><div><h3>Product Catalogue</h3><p>View, add, edit and remove products.</p></div><div className="filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products..."/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Active</option><option>Draft</option><option>Out of stock</option></select></div></div><ProductsTable products={filteredRows as Product[]} onEdit={p=>openModal('product',p)} onDelete={deleteProduct}/></section>}
        {section==='Vendors'&&role==='Admin'&&<section className="panel"><div className="toolbar"><div><h3>Vendor Management</h3><p>Review vendor applications and account status.</p></div><div className="filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search vendors..."/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Active</option><option>Pending</option><option>Suspended</option></select></div></div><VendorsTable vendors={filteredRows as Vendor[]} onEdit={v=>openModal('vendor',v)} onDelete={deleteVendor} onStatus={updateVendorStatus}/></section>}
        {section==='Orders'&&<section className="panel"><div className="toolbar"><div><h3>{role==='Admin'?'All Marketplace Orders':'Your Orders'}</h3><p>Track orders and update fulfilment status.</p></div><div className="filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search orders..."/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{['Pending','Processing','Shipped','Delivered','Cancelled'].map(s=><option key={s}>{s}</option>)}</select></div></div><OrdersTable orders={filteredRows as Order[]} onStatus={updateOrder}/></section>}
        {section==='Categories'&&role==='Admin'&&<section className="category-grid">{categoryList.map((c,i)=><article className="category-card" key={c}><span>{['💻','👕','🏠','💄','⚽','📚'][i%6]}</span><h3>{c}</h3><p>{db.products.filter(p=>p.category===c).length} products</p><button className="link-btn" onClick={()=>{setSection('Products');setQuery(c)}}>View products →</button></article>)}<button className="category-add" onClick={()=>openModal('category')}>＋ Add category</button></section>}
        {section==='Customers'&&role==='Admin'&&<section className="panel"><div className="toolbar"><div><h3>Customer Accounts</h3><p>Marketplace customer overview.</p></div><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search customers..."/></div><div className="table-scroll"><table><thead><tr><th>CUSTOMER</th><th>EMAIL</th><th>ORDERS</th><th>TOTAL SPENT</th><th>STATUS</th></tr></thead><tbody>{db.customers.filter(c=>`${c.name} ${c.email}`.toLowerCase().includes(query.toLowerCase())).map(c=><tr key={c.id}><td><b>{c.name}</b></td><td>{c.email}</td><td>{c.orders}</td><td>{money(c.spent)}</td><td><span className="pill active">{c.status}</span></td></tr>)}</tbody></table></div></section>}
        {section==='Reports'&&role==='Admin'&&<section className="stats"><Stat label="Gross Sales" value={money(countRevenue)} icon="₹" trend="Demo totals"/><Stat label="Average Order" value={money(visibleOrders.length?Math.round(countRevenue/visibleOrders.length):0)} icon="▤" trend="Across all orders"/><Stat label="Products Listed" value={String(db.products.length)} icon="▣" trend="All vendors"/><Stat label="Vendor Accounts" value={String(db.vendors.length)} icon="♙" trend="All statuses"/></section>}
        {section==='Store Profile'&&role==='Vendor'&&<section className="panel profile-panel"><div className="panel-head"><div><h3>Store Profile</h3><p>Update the information customers see about your store.</p></div><button className="yellow-btn" onClick={()=>openModal('profile')}>Edit Profile</button></div><div className="store-card"><div className="store-avatar">🏬</div><div><h2>{store.name}</h2><p>{store.description}</p><p>{store.email} · {store.phone}</p><p>{store.address}</p></div></div></section>}
        {section==='Settings'&&<section className="panel settings-panel"><h3>Account Settings</h3><p>Signed in as {role}. This is a local frontend preview account.</p><div className="setting-row"><span>Current role</span><b>{role}</b></div><div className="setting-row"><span>Workspace</span><b>{title}</b></div><button className="yellow-btn" onClick={()=>{setLogged(false);setRole(role==='Admin'?'Vendor':'Admin')}}>Switch role / Sign out</button></section>}
        <footer>© 2026 E-Shop Marketplace <span>{role} Workspace · Frontend preview</span></footer>
      </div>
    </main>
    {modal&&<div className="modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><form className="modal" onSubmit={modal==='product'?saveProduct:modal==='vendor'?saveVendor:modal==='profile'?saveProfile:(e)=>{e.preventDefault();if(form.name?.trim()&&!categoryList.includes(form.name.trim()))setCategoryList(c=>[...c,form.name.trim()]);setModal(null);setNotice('Category added.')}}>
      <button type="button" className="close" onClick={()=>setModal(null)}>×</button><h2>{editing?'Edit ': 'Add '}{modal==='product'?'Product':modal==='vendor'?'Vendor':modal==='category'?'Category':'Store Profile'}</h2>
      {modal==='product'&&<><label>Product name<input required value={form.name??''} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Enter product name"/></label><div className="form-grid"><label>Category<select value={form.category??categories[0]} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{categoryList.map(c=><option key={c}>{c}</option>)}</select></label><label>Price (₹)<input required type="number" min="0" value={form.price??''} onChange={e=>setForm(f=>({...f,price:e.target.value}))}/></label><label>Stock quantity<input required type="number" min="0" value={form.stock??''} onChange={e=>setForm(f=>({...f,stock:e.target.value}))}/></label>{role==='Admin'&&<label>Vendor<select value={form.vendorId??db.vendors[0]?.id} onChange={e=>setForm(f=>({...f,vendorId:e.target.value}))}>{db.vendors.map(v=><option value={v.id} key={v.id}>{v.name}</option>)}</select></label>}</div><label>Description<textarea value={form.description??''} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={3}/></label><label>Product image<input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(file){const reader=new FileReader();reader.onload=()=>setImagePreview(String(reader.result));reader.readAsDataURL(file)}}}/></label><div className="image-preview">{imagePreview? <img src={imagePreview} alt="Product preview"/> : <span>{form.image||'📦'} Image preview</span>}</div></>}
      {modal==='vendor'&&<><label>Vendor / Store name<input required value={form.name??''} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></label><label>Email address<input required type="email" value={form.email??''} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></label><label>Phone number<input value={form.phone??''} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/></label><label>Account status<select value={form.status??'Pending'} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{['Pending','Active','Suspended'].map(s=><option key={s}>{s}</option>)}</select></label></>}
      {modal==='category'&&<label>Category name<input required value={form.name??''} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></label>}
      {modal==='profile'&&<><label>Store name<input required value={form.name??''} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></label><label>Description<textarea value={form.description??''} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></label><label>Email<input type="email" value={form.email??''} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></label><label>Phone<input value={form.phone??''} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/></label><label>Address<input value={form.address??''} onChange={e=>setForm(f=>({...f,address:e.target.value}))}/></label></>}
      <div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setModal(null)}>Cancel</button><button className="yellow-btn">Save {modal==='product'?'Product':modal==='vendor'?'Vendor':modal==='category'?'Category':'Profile'}</button></div>
    </form></div>}
  </div>
}

function Stat({label,value,icon,trend}:{label:string;value:string;icon:string;trend:string}){return <article className="stat-card"><div className="stat-top"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small>{trend}</small></article>}
function ProductsTable({products,onEdit,onDelete}:{products:Product[];onEdit:(p:Product)=>void;onDelete:(id:string)=>void}){return <div className="table-scroll"><table><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>VENDOR</th><th>ACTIONS</th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td><span className="product-name"><i>{p.image.length<8?p.image:'📦'}</i><b>{p.name}</b></span></td><td>{p.category}</td><td>{money(p.price)}</td><td>{p.stock}</td><td><span className={`pill ${p.status.toLowerCase().replaceAll(' ','-')}`}>{p.status}</span></td><td>{p.vendorId}</td><td><button className="table-action" onClick={()=>onEdit(p)}>Edit</button><button className="delete-action" onClick={()=>onDelete(p.id)}>Delete</button></td></tr>)}</tbody></table>{!products.length&&<div className="empty">No products found.</div>}</div>}
function VendorsTable({vendors,onEdit,onDelete,onStatus}:{vendors:Vendor[];onEdit:(v:Vendor)=>void;onDelete:(id:string)=>void;onStatus:(id:string,s:Vendor['status'])=>void}){return <div className="table-scroll"><table><thead><tr><th>VENDOR</th><th>EMAIL</th><th>PHONE</th><th>JOINED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{vendors.map(v=><tr key={v.id}><td><b>{v.name}</b><small className="sub-id">{v.id}</small></td><td>{v.email}</td><td>{v.phone}</td><td>{v.joined}</td><td><select className="status-select" value={v.status} onChange={e=>onStatus(v.id,e.target.value as Vendor['status'])}>{['Active','Pending','Suspended'].map(s=><option key={s}>{s}</option>)}</select></td><td><button className="table-action" onClick={()=>onEdit(v)}>Edit</button><button className="delete-action" onClick={()=>onDelete(v.id)}>Delete</button></td></tr>)}</tbody></table>{!vendors.length&&<div className="empty">No vendors found.</div>}</div>}
function OrdersTable({orders,onStatus}:{orders:Order[];onStatus:(id:string,s:Order['status'])=>void}){return <div className="table-scroll"><table><thead><tr><th>ORDER ID</th><th>CUSTOMER</th><th>PRODUCT</th><th>DATE</th><th>TOTAL</th><th>STATUS / UPDATE</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><b>#{o.id}</b></td><td>{o.customer}<small className="sub-id">{o.email}</small></td><td>{o.product} × {o.quantity}</td><td>{o.date}</td><td><b>{money(o.total)}</b></td><td><select className={`status-select ${o.status.toLowerCase()}`} value={o.status} onChange={e=>onStatus(o.id,e.target.value as Order['status'])}>{['Pending','Processing','Shipped','Delivered','Cancelled'].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table>{!orders.length&&<div className="empty">No orders found.</div>}</div>}
export default App
