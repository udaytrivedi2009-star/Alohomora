// Alohomora Vendor Studio — Interactive Frontend State
const VENDOR_STATE_KEY = 'alohomora_vendor_data_v1';

const INITIAL_VENDOR_DATA = {
  storeName: 'Alohomora Botanicals',
  balance: 4620.00,
  products: [
    { id: 'VP-1', title: 'Handwoven Bamboo Tea Tray', emoji: '🎋', sku: 'BOT-101', price: 42.00, stock: 38, sold: 142 },
    { id: 'VP-2', title: 'Matcha Whisk & Bowl Set', emoji: '🍵', sku: 'BOT-102', price: 58.00, stock: 6, sold: 118 },
    { id: 'VP-3', title: 'Botanical Soy Wax Candle', emoji: '🕯️', sku: 'BOT-103', price: 24.00, stock: 45, sold: 96 },
    { id: 'VP-4', title: 'Pressed Herb Linen Journal', emoji: '📓', sku: 'BOT-104', price: 31.00, stock: 19, sold: 74 }
  ],
  orders: [
    { id: '#ORD-8841', product: 'Handwoven Bamboo Tea Tray', emoji: '🎋', customer: 'Neha Kulkarni', total: '$84.00', status: 'processing' },
    { id: '#ORD-8837', product: 'Matcha Whisk & Bowl Set', emoji: '🍵', customer: 'Arjun Kapoor', total: '$58.00', status: 'shipped' },
    { id: '#ORD-8832', product: 'Botanical Soy Wax Candle', emoji: '🕯️', customer: 'Meera Iyer', total: '$48.00', status: 'delivered' },
    { id: '#ORD-8829', product: 'Pressed Herb Linen Journal', emoji: '📓', customer: 'Kabir Das', total: '$31.00', status: 'delivered' }
  ],
  payouts: [
    { ref: 'PAY-9042', date: 'Nov 19, 2026', method: 'HDFC Bank •••• 4821', amount: '$3,180.00', status: 'completed' },
    { ref: 'PAY-8991', date: 'Nov 12, 2026', method: 'HDFC Bank •••• 4821', amount: '$2,940.00', status: 'completed' },
    { ref: 'PAY-8910', date: 'Nov 05, 2026', method: 'HDFC Bank •••• 4821', amount: '$3,410.00', status: 'completed' }
  ]
};

function loadVendorData() {
  try {
    const raw = localStorage.getItem(VENDOR_STATE_KEY);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(INITIAL_VENDOR_DATA));
  } catch {
    return JSON.parse(JSON.stringify(INITIAL_VENDOR_DATA));
  }
}

function saveVendorData(data) {
  localStorage.setItem(VENDOR_STATE_KEY, JSON.stringify(data));
}

let vendorData = loadVendorData();
let activeOrderFilter = 'all';

function showVendorToast(msg) {
  const box = document.getElementById('vendorToastBox');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'v-toast';
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => t.remove(), 3000);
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
  document.querySelectorAll('.sidebar .nav-item[data-vview]').forEach(item => {
    item.classList.toggle('active', item.dataset.vview === view);
  });
  document.querySelectorAll('.vendor-view').forEach(sec => {
    sec.classList.toggle('active', sec.id === `vview-${view}`);
  });
};

function renderVendorPortal() {
  try {
    const sess = JSON.parse(localStorage.getItem('alohomora_session_v1') || '{}');
    if (sess.name) {
      document.getElementById('vendorGreeting').textContent = `Welcome back, ${sess.name}!`;
      document.getElementById('vendorAvatar').textContent = sess.name.charAt(0).toUpperCase();
      document.getElementById('vProfileAvatar').textContent = sess.name.charAt(0).toUpperCase();
      document.getElementById('vProfileName').textContent = sess.name;
      document.getElementById('vProfileEmail').textContent = sess.email || 'vendor@alohomora.shop';
      document.getElementById('vProfileProvider').textContent = `${sess.provider || 'Email'} OAuth / Session`;
    }
  } catch {}

  document.getElementById('storeDisplayName').textContent = vendorData.storeName;
  document.getElementById('storeNameInput').value = vendorData.storeName;
  document.getElementById('vStatProducts').textContent = vendorData.products.length;
  document.getElementById('vAvailableBalance').textContent = `$${vendorData.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  // Recent Orders on Dashboard
  document.getElementById('vRecentOrdersList').innerHTML = vendorData.orders.slice(0, 3).map(o => `
    <div class="order-preview">
      <div class="thumb-emoji" style="width:55px;height:48px;font-size:22px;">${o.emoji}</div>
      <div>
        <strong>${o.product}</strong>
        <div class="text-muted" style="font-size:9px;">${o.id} • ${o.customer}</div>
      </div>
      <div class="amount">${o.total}</div>
    </div>
  `).join('');

  // Products Grid
  document.getElementById('vProductsGrid').innerHTML = vendorData.products.map(p => `
    <div class="product-card">
      <div class="product-emoji-cover">${p.emoji}</div>
      <h3>${p.title}</h3>
      <div class="product-price">$${Number(p.price).toFixed(2)}</div>
      <div class="stock-label">${p.stock > 8 ? `In Stock (${p.stock} units)` : `Low Stock (${p.stock} left)`}</div>
      <div class="product-actions">
        <button type="button" onclick="restockVendorItem('${p.id}')">+10 Stock</button>
        <button type="button" class="btn-danger" onclick="deleteVendorItem('${p.id}')">Delete</button>
      </div>
    </div>
  `).join('');

  // Orders Table
  const filteredOrders = vendorData.orders.filter(o => activeOrderFilter === 'all' || o.status === activeOrderFilter);
  document.getElementById('vOrdersTableBody').innerHTML = filteredOrders.map(o => `
    <tr>
      <td><strong>${o.id}</strong></td>
      <td><div class="table-product"><span class="thumb-emoji">${o.emoji}</span><span>${o.product}</span></div></td>
      <td>${o.customer}</td>
      <td><strong>${o.total}</strong></td>
      <td><span class="status ${o.status}">${o.status.toUpperCase()}</span></td>
      <td>
        ${o.status === 'processing'
          ? `<button type="button" class="btn-primary" onclick="advanceVendorOrder('${o.id}', 'shipped')">Mark Shipped</button>`
          : o.status === 'shipped'
          ? `<button type="button" onclick="advanceVendorOrder('${o.id}', 'delivered')">Mark Delivered</button>`
          : '<span class="text-success">Completed</span>'}
      </td>
    </tr>
  `).join('');

  // Inventory Table
  document.getElementById('vInventoryBody').innerHTML = vendorData.products.map(p => `
    <tr>
      <td><span class="thumb-emoji" style="margin-right:8px;">${p.emoji}</span><strong>${p.title}</strong></td>
      <td>${p.sku}</td>
      <td><strong>${p.stock}</strong> units</td>
      <td><span class="status ${p.stock > 8 ? 'in-stock' : 'low-stock'}">${p.stock > 8 ? 'IN STOCK' : 'LOW STOCK'}</span></td>
      <td><button type="button" class="btn-primary" onclick="restockVendorItem('${p.id}')">+ Restock 15</button></td>
    </tr>
  `).join('');

  // Top Products Analytics
  document.getElementById('vTopProductsList').innerHTML = vendorData.products.slice(0, 4).map(p => `
    <div class="top-product">
      <span class="thumb-emoji">${p.emoji}</span>
      <div>
        <div>${p.title}</div>
        <div class="progress" style="margin-top:3px;"><span style="width:${Math.min(100, Math.round((p.sold / 150) * 100))}%"></span></div>
      </div>
      <span style="text-align:right;">${p.sold} sold</span>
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
document.querySelectorAll('.sidebar .nav-item[data-vview]').forEach(link => {
  link.addEventListener('click', () => navigateVendor(link.dataset.vview));
});

// Order filter tabs
document.querySelectorAll('#vOrderTabs button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#vOrderTabs button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeOrderFilter = btn.dataset.ostatus;
    renderVendorPortal();
  });
});

// Add Vendor Product
document.getElementById('addVendorProdForm').addEventListener('submit', e => {
  e.preventDefault();
  const title = document.getElementById('vpTitle').value.trim();
  const emoji = document.getElementById('vpEmoji').value.trim() || '🌿';
  const price = parseFloat(document.getElementById('vpPrice').value) || 29;
  const stock = parseInt(document.getElementById('vpStock').value, 10) || 20;
  vendorData.products.unshift({
    id: 'VP-' + Date.now(),
    title, emoji,
    sku: 'BOT-' + Math.floor(200 + Math.random() * 700),
    price, stock, sold: 1
  });
  saveVendorData(vendorData);
  renderVendorPortal();
  closeVendorModal('addVendorProdModal');
  e.target.reset();
  showVendorToast(`Added "${title}" to your store!`);
});

// Save Store Settings
document.getElementById('saveStoreBtn').addEventListener('click', () => {
  vendorData.storeName = document.getElementById('storeNameInput').value.trim() || 'Alohomora Botanicals';
  saveVendorData(vendorData);
  renderVendorPortal();
  showVendorToast('Storefront details updated!');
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
    date: 'Nov 26, 2026',
    method: 'HDFC Bank •••• 4821',
    amount: `$${amt}`,
    status: 'completed'
  });
  vendorData.balance = 0;
  saveVendorData(vendorData);
  renderVendorPortal();
  showVendorToast(`Payout of $${amt} initiated to HDFC Bank!`);
});

// Support Ticket & Notifications
document.getElementById('openTicketBtn').addEventListener('click', () => {
  showVendorToast('Priority ticket #SUP-492 created! Our partner team will respond shortly.');
});
document.getElementById('vendorNotifBtn').addEventListener('click', () => {
  showVendorToast('2 new orders & 1 low-stock alert in your store.');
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
