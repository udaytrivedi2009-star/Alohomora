// Alohomora Admin Control Center — Interactive Frontend State
const ADMIN_STATE_KEY = 'alohomora_admin_data_v2';

const DEFAULT_PRODUCT_IMAGES = {
  'ALO-001': 'assets/products/bamboo-tray.jpg',
  'ALO-002': 'assets/products/matcha-set.jpg',
  'ALO-003': 'assets/products/terracotta-carafe.jpg',
  'ALO-004': 'assets/products/linen-tote.jpg'
};

const INITIAL_ADMIN_DATA = {
  vendors: [
    { id: 'V-101', store: 'Alohomora Botanicals', owner: 'Riya Sharma', products: 24, sales: '$24,890', status: 'approved' },
    { id: 'V-102', store: 'Kala Terracotta Studio', owner: 'Kabir Verma', products: 18, sales: '$19,420', status: 'approved' },
    { id: 'V-103', store: 'Saffron & Loom', owner: 'Ananya Nair', products: 31, sales: '$34,110', status: 'approved' },
    { id: 'V-104', store: 'Nilgiri Heritage Teas', owner: 'Vikram Menon', products: 12, sales: '$8,640', status: 'pending' },
    { id: 'V-105', store: 'Zari Craft Collective', owner: 'Fatima Sheikh', products: 9, sales: '$4,290', status: 'pending' }
  ],
  products: [
    { sku: 'ALO-001', name: 'Handwoven Bamboo Tea Tray', vendor: 'Alohomora Botanicals', category: 'Home & Decor', price: 42.00, stock: 38, status: 'in-stock', image: 'assets/products/bamboo-tray.jpg' },
    { sku: 'ALO-002', name: 'Himalayan Matcha Reserve', vendor: 'Nilgiri Heritage Teas', category: 'Wellness & Tea', price: 29.50, stock: 7, status: 'low-stock', image: 'assets/products/matcha-set.jpg' },
    { sku: 'ALO-003', name: 'Terracotta Pour-Over Carafe', vendor: 'Kala Terracotta Studio', category: 'Home & Decor', price: 54.00, stock: 19, status: 'in-stock', image: 'assets/products/terracotta-carafe.jpg' },
    { sku: 'ALO-004', name: 'Organic Linen Market Tote', vendor: 'Saffron & Loom', category: 'Apparel', price: 36.00, stock: 0, status: 'out-of-stock', image: 'assets/products/linen-tote.jpg' }
  ],
  orders: [
    { id: '#ORD-8841', customer: 'Neha Kulkarni', vendor: 'Alohomora Botanicals', date: 'Nov 26, 2026', total: '$84.00', status: 'processing' },
    { id: '#ORD-8840', customer: 'Rohan Das', vendor: 'Kala Terracotta Studio', date: 'Nov 25, 2026', total: '$108.00', status: 'delivered' },
    { id: '#ORD-8839', customer: 'Priya Menon', vendor: 'Saffron & Loom', date: 'Nov 25, 2026', total: '$72.00', status: 'delivered' },
    { id: '#ORD-8838', customer: 'Siddharth Rao', vendor: 'Nilgiri Heritage Teas', date: 'Nov 24, 2026', total: '$59.00', status: 'processing' }
  ],
  customers: [
    { name: 'Neha Kulkarni', email: 'neha.k@example.com', orders: 14, spend: '$942.50', status: 'active' },
    { name: 'Rohan Das', email: 'rohan.das@example.com', orders: 9, spend: '$618.00', status: 'active' },
    { name: 'Priya Menon', email: 'priya.m@example.com', orders: 21, spend: '$1,480.00', status: 'active' },
    { name: 'Siddharth Rao', email: 'sid.rao@example.com', orders: 5, spend: '$310.00', status: 'active' }
  ]
};

function loadAdminData() {
  try {
    const saved = localStorage.getItem(ADMIN_STATE_KEY);
    if (!saved) return JSON.parse(JSON.stringify(INITIAL_ADMIN_DATA));
    const parsed = JSON.parse(saved);
    parsed.products = (parsed.products || []).map(p => ({
      ...p,
      image: p.image || DEFAULT_PRODUCT_IMAGES[p.sku] || 'assets/products/bamboo-tray.jpg'
    }));
    return parsed;
  } catch {
    return JSON.parse(JSON.stringify(INITIAL_ADMIN_DATA));
  }
}

function saveAdminData(data) {
  localStorage.setItem(ADMIN_STATE_KEY, JSON.stringify(data));
}

let adminData = loadAdminData();

function showAdminToast(text) {
  const container = document.getElementById('adminToastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.textContent = text;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

window.openModal = function(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
};

window.closeModal = function(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
};

window.navigateAdmin = function(section) {
  document.querySelectorAll('.portal-sidebar .nav-link[data-section]').forEach(link => {
    link.classList.toggle('active', link.dataset.section === section);
  });
  document.querySelectorAll('.portal-view').forEach(sec => {
    sec.classList.toggle('active', sec.id === `sec-${section}`);
  });
};

function renderAllAdmin() {
  try {
    const sess = JSON.parse(localStorage.getItem('alohomora_session_v1') || '{}');
    if (sess.name) {
      document.getElementById('adminUserLabel').textContent = `${sess.name} (${sess.provider || 'Admin'})`;
      document.getElementById('adminAvatar').textContent = sess.name.charAt(0).toUpperCase();
    }
  } catch {}

  // Overview Alerts
  const pendingVendors = adminData.vendors.filter(v => v.status === 'pending');
  const alertsList = document.getElementById('overviewAlertsList');
  alertsList.innerHTML = pendingVendors.length
    ? pendingVendors.map(v => `
      <div class="recent-item">
        <div class="recent-item-info">
          <div class="recent-item-title">${v.store}</div>
          <div class="item-meta-sub">Owner: ${v.owner} &middot; Application pending</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" onclick="approveVendor('${v.id}')">Approve</button>
      </div>
    `).join('')
    : '<p class="page-subtitle" style="margin:8px 0;">All vendor applications are reviewed and up to date.</p>';

  // Overview Orders
  document.getElementById('overviewOrdersBody').innerHTML = adminData.orders.slice(0, 4).map(o => `
    <tr>
      <td><strong>${o.id}</strong></td>
      <td>${o.customer}</td>
      <td>${o.vendor}</td>
      <td><strong>${o.total}</strong></td>
      <td><span class="status ${o.status}">${o.status.toUpperCase()}</span></td>
    </tr>
  `).join('');

  // Vendors Table
  const vQuery = (document.getElementById('vendorSearch')?.value || '').toLowerCase();
  const vFilter = document.getElementById('vendorStatusFilter')?.value || 'all';
  const filteredVendors = adminData.vendors.filter(v =>
    (vFilter === 'all' || v.status === vFilter) &&
    (v.store.toLowerCase().includes(vQuery) || v.owner.toLowerCase().includes(vQuery))
  );
  document.getElementById('vendorsTableBody').innerHTML = filteredVendors.map(v => `
    <tr>
      <td><strong>${v.store}</strong></td>
      <td>${v.owner}</td>
      <td>${v.products}</td>
      <td>${v.sales}</td>
      <td><span class="status ${v.status}">${v.status.toUpperCase()}</span></td>
      <td>
        <div style="display:flex;gap:6px;">
          ${v.status !== 'approved' ? `<button type="button" class="btn btn-primary btn-sm" onclick="approveVendor('${v.id}')">Approve</button>` : ''}
          <button type="button" class="btn btn-sm" onclick="toggleVendorSuspend('${v.id}')">${v.status === 'inactive' ? 'Activate' : 'Suspend'}</button>
        </div>
      </td>
    </tr>
  `).join('');

  // Products Table with Images
  const pQuery = (document.getElementById('adminProductSearch')?.value || '').toLowerCase();
  const pFilter = document.getElementById('adminProductStockFilter')?.value || 'all';
  const filteredProds = adminData.products.filter(p =>
    (pFilter === 'all' || p.status === pFilter) &&
    (p.name.toLowerCase().includes(pQuery) || p.sku.toLowerCase().includes(pQuery))
  );
  document.getElementById('adminProductsBody').innerHTML = filteredProds.map(p => `
    <tr>
      <td>
        <div class="item-cell">
          <img class="item-thumb" src="${p.image}" alt="${p.name}">
          <div>
            <strong>${p.name}</strong>
            <div class="item-meta-sub">${p.sku}</div>
          </div>
        </div>
      </td>
      <td>${p.vendor}</td>
      <td>${p.category}</td>
      <td><strong>$${Number(p.price).toFixed(2)}</strong></td>
      <td>${p.stock}</td>
      <td><span class="status ${p.status}">${p.status.replace('-', ' ').toUpperCase()}</span></td>
      <td><button type="button" class="btn btn-danger btn-sm" onclick="deleteAdminProduct('${p.sku}')">Remove</button></td>
    </tr>
  `).join('');

  // Orders Table
  const oQuery = (document.getElementById('adminOrderSearch')?.value || '').toLowerCase();
  const oFilter = document.getElementById('adminOrderStatusFilter')?.value || 'all';
  const filteredOrders = adminData.orders.filter(o =>
    (oFilter === 'all' || o.status === oFilter) &&
    (o.id.toLowerCase().includes(oQuery) || o.customer.toLowerCase().includes(oQuery))
  );
  document.getElementById('adminOrdersBody').innerHTML = filteredOrders.map(o => `
    <tr>
      <td><strong>${o.id}</strong></td>
      <td>${o.customer}</td>
      <td>${o.vendor}</td>
      <td>${o.date}</td>
      <td><strong>${o.total}</strong></td>
      <td><span class="status ${o.status}">${o.status.toUpperCase()}</span></td>
      <td>
        <select style="height:32px;font-size:12px;" onchange="updateAdminOrderStatus('${o.id}', this.value)">
          <option value="processing" ${o.status === 'processing' ? 'selected' : ''}>Processing</option>
          <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Delivered</option>
          <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
    </tr>
  `).join('');

  // Customers Table
  document.getElementById('adminCustomersBody').innerHTML = adminData.customers.map(c => `
    <tr>
      <td><strong>${c.name}</strong></td>
      <td>${c.email}</td>
      <td>${c.orders}</td>
      <td><strong>${c.spend}</strong></td>
      <td><span class="status active">ACTIVE</span></td>
    </tr>
  `).join('');

  document.getElementById('kpiVendors').innerHTML = `${adminData.vendors.filter(v => v.status === 'approved').length} <span class="stat-badge">active</span>`;
  document.getElementById('kpiProducts').innerHTML = `${adminData.products.length + 644} <span class="stat-badge">+live</span>`;
}

window.approveVendor = function(id) {
  const v = adminData.vendors.find(x => x.id === id);
  if (v) {
    v.status = 'approved';
    saveAdminData(adminData);
    renderAllAdmin();
    showAdminToast(`Approved vendor "${v.store}"`);
  }
};

window.toggleVendorSuspend = function(id) {
  const v = adminData.vendors.find(x => x.id === id);
  if (v) {
    v.status = v.status === 'inactive' ? 'approved' : 'inactive';
    saveAdminData(adminData);
    renderAllAdmin();
    showAdminToast(`Updated "${v.store}" status to ${v.status}`);
  }
};

window.deleteAdminProduct = function(sku) {
  adminData.products = adminData.products.filter(p => p.sku !== sku);
  saveAdminData(adminData);
  renderAllAdmin();
  showAdminToast(`Removed product ${sku}`);
};

window.updateAdminOrderStatus = function(id, status) {
  const o = adminData.orders.find(x => x.id === id);
  if (o) {
    o.status = status;
    saveAdminData(adminData);
    renderAllAdmin();
    showAdminToast(`Order ${id} marked as ${status}`);
  }
};

// Navigation listeners
document.querySelectorAll('.portal-sidebar .nav-link[data-section]').forEach(link => {
  link.addEventListener('click', () => navigateAdmin(link.dataset.section));
});

// Filters
['vendorSearch', 'vendorStatusFilter', 'adminProductSearch', 'adminProductStockFilter', 'adminOrderSearch', 'adminOrderStatusFilter'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', renderAllAdmin);
});

// Quick header search routes to products
const globalSearch = document.getElementById('globalAdminSearch');
if (globalSearch) {
  globalSearch.addEventListener('input', e => {
    const prodSearch = document.getElementById('adminProductSearch');
    if (prodSearch) {
      prodSearch.value = e.target.value;
      renderAllAdmin();
    }
  });
}

// Modals & Forms
document.getElementById('openAddVendorBtn').addEventListener('click', () => openModal('addVendorModal'));
document.getElementById('addVendorForm').addEventListener('submit', e => {
  e.preventDefault();
  const store = document.getElementById('newVendorStore').value.trim();
  const owner = document.getElementById('newVendorOwner').value.trim();
  const status = document.getElementById('newVendorStatus').value;
  adminData.vendors.unshift({
    id: 'V-' + Math.floor(106 + Math.random() * 890),
    store, owner, products: 1, sales: '$0', status
  });
  saveAdminData(adminData);
  renderAllAdmin();
  closeModal('addVendorModal');
  e.target.reset();
  showAdminToast(`Onboarded vendor "${store}"`);
});

document.getElementById('openAddProductAdminBtn').addEventListener('click', () => openModal('addProductAdminModal'));
document.getElementById('addProductAdminForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('newProdName').value.trim();
  const vendor = document.getElementById('newProdVendor').value.trim();
  const category = document.getElementById('newProdCat').value.trim();
  const price = parseFloat(document.getElementById('newProdPrice').value) || 25;
  const image = document.getElementById('newProdImage').value || 'assets/products/bamboo-tray.jpg';
  adminData.products.unshift({
    sku: 'ALO-' + Math.floor(100 + Math.random() * 899),
    name, vendor, category, price, stock: 20, status: 'in-stock', image
  });
  saveAdminData(adminData);
  renderAllAdmin();
  closeModal('addProductAdminModal');
  e.target.reset();
  showAdminToast(`Published "${name}" to catalog`);
});

// Settings tabs
document.querySelectorAll('.settings-tabs a').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.settings-tabs a').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('stab-general').style.display = tab.dataset.stab === 'general' ? 'block' : 'none';
    document.getElementById('stab-oauth').style.display = tab.dataset.stab === 'oauth' ? 'block' : 'none';
  });
});

document.getElementById('adminSettingsForm').addEventListener('submit', e => {
  e.preventDefault();
  showAdminToast('Platform settings saved.');
});

// CSV Export
document.getElementById('exportReportBtn').addEventListener('click', () => {
  const rows = [['Order ID', 'Customer', 'Vendor', 'Date', 'Total', 'Status'],
    ...adminData.orders.map(o => [o.id, o.customer, o.vendor, o.date, o.total, o.status])];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'alohomora_marketplace_report.csv';
  a.click();
  showAdminToast('Downloaded alohomora_marketplace_report.csv');
});

// Portal Switch & Logout
document.getElementById('switchToVendorBtn').addEventListener('click', () => {
  window.location.href = 'vendor-dashboard.html';
});
document.getElementById('openLogoutModal').addEventListener('click', () => openModal('logoutModal'));
document.getElementById('confirmAdminLogout').addEventListener('click', () => {
  localStorage.removeItem('alohomora_session_v1');
  window.location.href = 'index.html';
});

renderAllAdmin();
