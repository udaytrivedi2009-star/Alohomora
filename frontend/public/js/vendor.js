// Alohomora Vendor Studio — Interactive Frontend State
const VENDOR_STATE_KEY = 'alohomora_vendor_data_v2';

const DEFAULT_VENDOR_IMAGES = {
  'VP-1': 'assets/products/bamboo-tray.jpg',
  'VP-2': 'assets/products/matcha-set.jpg',
  'VP-3': 'assets/products/soy-candle.jpg',
  'VP-4': 'assets/products/linen-journal.jpg'
};

const INITIAL_VENDOR_DATA = {
  storeName: 'Alohomora Botanicals',
  balance: 4620.00,
  products: [
    { id: 'VP-1', title: 'Handwoven Bamboo Tea Tray', image: 'assets/products/bamboo-tray.jpg', sku: 'BOT-101', price: 42.00, stock: 38, sold: 142 },
    { id: 'VP-2', title: 'Matcha Whisk & Bowl Set', image: 'assets/products/matcha-set.jpg', sku: 'BOT-102', price: 58.00, stock: 6, sold: 118 },
    { id: 'VP-3', title: 'Botanical Soy Wax Candle', image: 'assets/products/soy-candle.jpg', sku: 'BOT-103', price: 24.00, stock: 45, sold: 96 },
    { id: 'VP-4', title: 'Pressed Herb Linen Journal', image: 'assets/products/linen-journal.jpg', sku: 'BOT-104', price: 31.00, stock: 19, sold: 74 }
  ],
  orders: [
    { id: '#ORD-8841', product: 'Handwoven Bamboo Tea Tray', image: 'assets/products/bamboo-tray.jpg', customer: 'Neha Kulkarni', total: '$84.00', status: 'processing' },
    { id: '#ORD-8837', product: 'Matcha Whisk & Bowl Set', image: 'assets/products/matcha-set.jpg', customer: 'Arjun Kapoor', total: '$58.00', status: 'shipped' },
    { id: '#ORD-8832', product: 'Botanical Soy Wax Candle', image: 'assets/products/soy-candle.jpg', customer: 'Meera Iyer', total: '$48.00', status: 'delivered' },
    { id: '#ORD-8829', product: 'Pressed Herb Linen Journal', image: 'assets/products/linen-journal.jpg', customer: 'Kabir Das', total: '$31.00', status: 'delivered' }
  ],
  payouts: [
    { ref: 'PAY-9042', date: 'Nov 19, 2026', method: 'HDFC Bank **** 4821', amount: '$3,180.00', status: 'completed' },
    { ref: 'PAY-8991', date: 'Nov 12, 2026', method: 'HDFC Bank **** 4821', amount: '$2,940.00', status: 'completed' },
    { ref: 'PAY-8910', date: 'Nov 05, 2026', method: 'HDFC Bank **** 4821', amount: '$3,410.00', status: 'completed' }
  ]
};

function loadVendorData() {
  try {
    const raw = localStorage.getItem(VENDOR_STATE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(INITIAL_VENDOR_DATA));
    const parsed = JSON.parse(raw);
    parsed.products = (parsed.products || []).map(p => ({
      ...p,
      image: p.image || DEFAULT_VENDOR_IMAGES[p.id] || 'assets/products/bamboo-tray.jpg'
    }));
    parsed.orders = (parsed.orders || []).map((o, idx) => ({
      ...o,
      image: o.image || Object.values(DEFAULT_VENDOR_IMAGES)[idx % 4]
    }));
    return parsed;
  } catch {
    return JSON.parse(JSON.stringify(INITIAL_VENDOR_DATA));
  }
}

function saveVendorData(data) {
  localStorage.setItem(VENDOR_STATE_KEY, JSON.stringify(data));
}

let vendorData = loadVendorData();
let activeOrderFilter = 'all';
let customUploadedImageDataUrl = '';

function showVendorToast(msg) {
  const box = document.getElementById('vendorToastBox');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'toast-msg';
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

window.openVendorModal = function(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
};

window.closeVendorModal = function(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
};

window.navigateVendor = function(view) {
  document.querySelectorAll('.portal-sidebar .nav-link[data-vview]').forEach(item => {
    item.classList.toggle('active', item.dataset.vview === view);
  });
  document.querySelectorAll('.portal-view').forEach(sec => {
    sec.classList.toggle('active', sec.id === `vview-${view}`);
  });
};

function renderVendorPortal() {
  try {
    const sess = JSON.parse(localStorage.getItem('alohomora_session_v1') || '{}');
    if (sess.name) {
      document.getElementById('vendorGreeting').textContent = `Welcome back, ${sess.name}`;
      document.getElementById('vendorHeaderName').textContent = sess.name;
      document.getElementById('vendorAvatar').textContent = sess.name.charAt(0).toUpperCase();
      document.getElementById('vProfileAvatar').textContent = sess.name.charAt(0).toUpperCase();
      document.getElementById('vProfileName').textContent = sess.name;
      document.getElementById('vProfileEmail').textContent = sess.email || 'vendor@alohomora.shop';
      document.getElementById('vProfileProvider').textContent = `${sess.provider || 'Email'} OAuth / Session`;
    }
  } catch {}

  const searchQuery = (document.getElementById('vendorQuickSearch')?.value || '').trim().toLowerCase();

  document.getElementById('storeDisplayName').textContent = vendorData.storeName;
  document.getElementById('storeNameInput').value = vendorData.storeName;
  document.getElementById('vProfileStore').textContent = vendorData.storeName;
  document.getElementById('vStatProducts').textContent = vendorData.products.length;
  document.getElementById('vAvailableBalance').textContent = `$${vendorData.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  // Recent Orders on Dashboard (with product images)
  document.getElementById('vRecentOrdersList').innerHTML = vendorData.orders.slice(0, 3).map(o => `
    <div class="recent-item">
      <img class="item-thumb" src="${o.image}" alt="${o.product}">
      <div class="recent-item-info">
        <div class="recent-item-title">${o.product}</div>
        <div class="item-meta-sub">${o.id} &middot; ${o.customer}</div>
      </div>
      <div class="recent-item-amount">${o.total}</div>
    </div>
  `).join('');

  // Products Grid (with studio product photos)
  const filteredProducts = vendorData.products.filter(p =>
    !searchQuery || p.title.toLowerCase().includes(searchQuery) || p.sku.toLowerCase().includes(searchQuery)
  );
  document.getElementById('vProductsGrid').innerHTML = filteredProducts.map(p => `
    <div class="product-card">
      <div class="product-card-img-wrap">
        <img src="${p.image}" alt="${p.title}">
      </div>
      <div class="product-card-body">
        <div class="product-card-sku">${p.sku}</div>
        <div class="product-card-title">${p.title}</div>
        <div class="product-card-price">$${Number(p.price).toFixed(2)}</div>
        <div style="margin-bottom:8px;">
          <span class="status ${p.stock > 8 ? 'in-stock' : 'low-stock'}">
            ${p.stock > 8 ? `In Stock (${p.stock})` : `Low Stock (${p.stock} left)`}
          </span>
        </div>
        <div class="product-card-actions">
          <button type="button" class="btn btn-soft btn-sm" onclick="restockVendorItem('${p.id}')">+15 Stock</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="deleteVendorItem('${p.id}')">Delete</button>
        </div>
      </div>
    </div>
  `).join('');

  // Orders Table (with product images)
  const filteredOrders = vendorData.orders.filter(o =>
    (activeOrderFilter === 'all' || o.status === activeOrderFilter) &&
    (!searchQuery || o.product.toLowerCase().includes(searchQuery) || o.id.toLowerCase().includes(searchQuery) || o.customer.toLowerCase().includes(searchQuery))
  );
  document.getElementById('vOrdersTableBody').innerHTML = filteredOrders.map(o => `
    <tr>
      <td><strong>${o.id}</strong></td>
      <td>
        <div class="item-cell">
          <img class="item-thumb" src="${o.image}" alt="${o.product}">
          <span><strong>${o.product}</strong></span>
        </div>
      </td>
      <td>${o.customer}</td>
      <td><strong>${o.total}</strong></td>
      <td><span class="status ${o.status}">${o.status.toUpperCase()}</span></td>
      <td>
        ${o.status === 'processing'
          ? `<button type="button" class="btn btn-primary btn-sm" onclick="advanceVendorOrder('${o.id}', 'shipped')">Mark Shipped</button>`
          : o.status === 'shipped'
          ? `<button type="button" class="btn btn-soft btn-sm" onclick="advanceVendorOrder('${o.id}', 'delivered')">Mark Delivered</button>`
          : '<span style="color:#2b6e35;font-weight:600;font-size:12px;">Completed</span>'}
      </td>
    </tr>
  `).join('');

  // Inventory Table (with product images)
  document.getElementById('vInventoryBody').innerHTML = vendorData.products.map(p => `
    <tr>
      <td>
        <div class="item-cell">
          <img class="item-thumb" src="${p.image}" alt="${p.title}">
          <strong>${p.title}</strong>
        </div>
      </td>
      <td>${p.sku}</td>
      <td><strong>${p.stock}</strong> units</td>
      <td><span class="status ${p.stock > 8 ? 'in-stock' : 'low-stock'}">${p.stock > 8 ? 'IN STOCK' : 'LOW STOCK'}</span></td>
      <td><button type="button" class="btn btn-primary btn-sm" onclick="restockVendorItem('${p.id}')">+ Restock 15</button></td>
    </tr>
  `).join('');

  // Top Products Analytics (with product images)
  document.getElementById('vTopProductsList').innerHTML = vendorData.products.slice(0, 4).map(p => `
    <div class="recent-item">
      <img class="item-thumb" src="${p.image}" alt="${p.title}">
      <div class="recent-item-info">
        <div class="recent-item-title">${p.title}</div>
        <div class="progress-track" style="margin-top:6px;"><div class="progress-fill" style="width:${Math.min(100, Math.round((p.sold / 150) * 100))}%"></div></div>
      </div>
      <div class="recent-item-amount">${p.sold} sold</div>
    </div>
  `).join('');

  // Payouts Table
  document.getElementById('vPayoutsBody').innerHTML = vendorData.payouts.map(pay => `
    <tr>
      <td><strong>${pay.ref}</strong></td>
      <td>${pay.date}</td>
      <td>${pay.method}</td>
      <td><strong>${pay.amount}</strong></td>
      <td><span class="status completed">${pay.status.toUpperCase()}</span></td>
    </tr>
  `).join('');
}

window.restockVendorItem = function(id) {
  const item = vendorData.products.find(p => p.id === id);
  if (item) {
    item.stock += 15;
    saveVendorData(vendorData);
    renderVendorPortal();
    showVendorToast(`Restocked "${item.title}" (+15 units)`);
  }
};

window.deleteVendorItem = function(id) {
  vendorData.products = vendorData.products.filter(p => p.id !== id);
  saveVendorData(vendorData);
  renderVendorPortal();
  showVendorToast('Product listing removed');
};

window.advanceVendorOrder = function(id, nextStatus) {
  const ord = vendorData.orders.find(o => o.id === id);
  if (ord) {
    ord.status = nextStatus;
    saveVendorData(vendorData);
    renderVendorPortal();
    showVendorToast(`Order ${id} updated to ${nextStatus.toUpperCase()}`);
  }
};

// Sidebar navigation
document.querySelectorAll('.portal-sidebar .nav-link[data-vview]').forEach(link => {
  link.addEventListener('click', () => navigateVendor(link.dataset.vview));
});

// Quick header search
const quickSearchEl = document.getElementById('vendorQuickSearch');
if (quickSearchEl) {
  quickSearchEl.addEventListener('input', renderVendorPortal);
}

// Order filter tabs
document.querySelectorAll('#vOrderTabs button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#vOrderTabs button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeOrderFilter = btn.dataset.ostatus;
    renderVendorPortal();
  });
});

// Image preview in Add Product Modal
const vpImageSelect = document.getElementById('vpImageSelect');
const vpImageFile = document.getElementById('vpImageFile');
const vpImagePreview = document.getElementById('vpImagePreview');

if (vpImageSelect) {
  vpImageSelect.addEventListener('change', () => {
    customUploadedImageDataUrl = '';
    if (vpImageFile) vpImageFile.value = '';
    if (vpImagePreview) vpImagePreview.src = vpImageSelect.value;
  });
}

if (vpImageFile) {
  vpImageFile.addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      customUploadedImageDataUrl = ev.target.result;
      if (vpImagePreview) vpImagePreview.src = customUploadedImageDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

// Add Vendor Product
document.getElementById('addVendorProdForm').addEventListener('submit', e => {
  e.preventDefault();
  const title = document.getElementById('vpTitle').value.trim();
  const price = parseFloat(document.getElementById('vpPrice').value) || 29;
  const stock = parseInt(document.getElementById('vpStock').value, 10) || 20;
  const image = customUploadedImageDataUrl || vpImageSelect.value || 'assets/products/bamboo-tray.jpg';

  vendorData.products.unshift({
    id: 'VP-' + Date.now(),
    title,
    image,
    sku: 'BOT-' + Math.floor(200 + Math.random() * 700),
    price,
    stock,
    sold: 1
  });
  saveVendorData(vendorData);
  renderVendorPortal();
  closeVendorModal('addVendorProdModal');
  e.target.reset();
  customUploadedImageDataUrl = '';
  if (vpImagePreview) vpImagePreview.src = 'assets/products/bamboo-tray.jpg';
  showVendorToast(`Added "${title}" to your store.`);
});

// Save Store Settings
document.getElementById('saveStoreBtn').addEventListener('click', () => {
  vendorData.storeName = document.getElementById('storeNameInput').value.trim() || 'Alohomora Botanicals';
  saveVendorData(vendorData);
  renderVendorPortal();
  showVendorToast('Storefront details updated.');
});

// Withdraw Balance
document.getElementById('withdrawBtn').addEventListener('click', () => {
  if (vendorData.balance <= 0) {
    showVendorToast('No available balance to withdraw right now.');
    return;
  }
  const amt = vendorData.balance.toLocaleString('en-US', { minimumFractionDigits: 2 });
  vendorData.payouts.unshift({
    ref: 'PAY-' + Math.floor(9100 + Math.random() * 899),
    date: 'Dec 08, 2026',
    method: 'HDFC Bank **** 4821',
    amount: `$${amt}`,
    status: 'completed'
  });
  vendorData.balance = 0;
  saveVendorData(vendorData);
  renderVendorPortal();
  showVendorToast(`Payout of $${amt} initiated to HDFC Bank.`);
});

// Support Ticket Form
const supportForm = document.getElementById('supportTicketForm');
if (supportForm) {
  supportForm.addEventListener('submit', e => {
    e.preventDefault();
    const ticketId = 'SUP-' + Math.floor(400 + Math.random() * 599);
    showVendorToast(`Priority ticket #${ticketId} submitted. Our partner team will respond shortly.`);
    e.target.reset();
  });
}

document.getElementById('vendorNotifBtn').addEventListener('click', () => {
  showVendorToast('2 new orders and 1 low-stock alert in your store.');
});

// Portal Switch & Logout
document.getElementById('switchToAdminBtn').addEventListener('click', () => {
  window.location.href = 'admin-dashboard.html';
});
document.getElementById('vendorLogoutBtn').addEventListener('click', () => {
  localStorage.removeItem('alohomora_session_v1');
  window.location.href = 'index.html';
});

renderVendorPortal();
