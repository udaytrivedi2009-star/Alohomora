// Alohomora Admin Control Center — Interactive Frontend State
const ADMIN_STATE_KEY = 'alohomora_admin_data_v1';

const INITIAL_ADMIN_DATA = {
  vendors: [
    { id: 'V-101', store: 'Alohomora Botanicals', owner: 'Riya Sharma', products: 24, sales: '$24,890', status: 'approved' },
    { id: 'V-102', store: 'Kala Terracotta Studio', owner: 'Kabir Verma', products: 18, sales: '$19,420', status: 'approved' },
    { id: 'V-103', store: 'Saffron & Loom', owner: 'Ananya Nair', products: 31, sales: '$34,110', status: 'approved' },
    { id: 'V-104', store: 'Nilgiri Heritage Teas', owner: 'Vikram Menon', products: 12, sales: '$8,640', status: 'pending' },
    { id: 'V-105', store: 'Zari Craft Collective', owner: 'Fatima Sheikh', products: 9, sales: '$4,290', status: 'pending' }
  ],
  products: [
    { sku: 'ALO-001', name: 'Handwoven Bamboo Tea Tray', vendor: 'Alohomora Botanicals', category: 'Home & Decor', price: 42.00, stock: 38, status: 'in-stock' },
    { sku: 'ALO-002', name: 'Himalayan Matcha Reserve', vendor: 'Nilgiri Heritage Teas', category: 'Wellness & Tea', price: 29.50, stock: 7, status: 'low-stock' },
    { sku: 'ALO-003', name: 'Terracotta Pour-Over Carafe', vendor: 'Kala Terracotta Studio', category: 'Home & Decor', price: 54.00, stock: 19, status: 'in-stock' },
    { sku: 'ALO-004', name: 'Organic Linen Market Tote', vendor: 'Saffron & Loom', category: 'Apparel', price: 36.00, stock: 0, status: 'out-of-stock' }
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
    return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(INITIAL_ADMIN_DATA));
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

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function navigateAdmin(section) {
  document.querySelectorAll('.admin-sidebar .nav-link[data-section]').forEach(link => {
    link.classList.toggle('active', link.dataset.section === section);
  });
  document.querySelectorAll('.view-section').forEach(sec => {
    sec.classList.toggle('active', sec.id === `sec-${section}`);
  });
}

function renderAllAdmin() {
  // Session user badge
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
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid #edf0eb;border-radius:6px;background:#fbfcfa;">
        <div>
          <strong style="font-size:11px;">${v.store}</strong>
          <div style="font-size:9px;color:#788174;">Owner: ${v.owner} • Application pending</div>
        </div>
        <button type="button" class="btn-primary" onclick="approveVendor('${v.id}')">Approve</button>
      </div>
    `).join('')
    : '<p class="muted" style="margin:8px 0;">All vendor applications are reviewed and up to date.</p>';

  // Overview Orders
  document.getElementById('overviewOrdersBody').innerHTML = adminData.orders.slice(0, 4).map(o => `
    <tr>
      <td><strong>${o.id}</strong></td>
      <td>${o.customer}</td>
      <td>${o.vendor}</td>
      <td>${o.total}</td>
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
      <td class="table-actions">
        ${v.status !== 'approved' ? `<button type="button" class="btn-primary" onclick="approveVendor('${v.id}')">Approve</button>` : ''}
        <button type="button" onclick="toggleVendorSuspend('${v.id}')">${v.status === 'inactive' ? 'Activate' : 'Suspend'}</button>
      </td>
    </tr>
  `).join('');

  // Products Table
  const pQuery = (document.getElementById('adminProductSearch')?.value || '').toLowerCase();
  const pFilter = document.getElementById('adminProductStockFilter')?.value || 'all';
  const filteredProds = adminData.products.filter(p =>
    (pFilter === 'all' || p.status === pFilter) &&
    (p.name.toLowerCase().includes(pQuery) || p.sku.toLowerCase().includes(pQuery))
  );
  document.getElementById('adminProductsBody').innerHTML = filteredProds.map(p => `
    <tr>
      <td><strong>${p.name}</strong><div style="font-size:9px;color:#788174;">${p.sku}</div></td>
      <td>${p.vendor}</td>
      <td>${p.category}</td>
      <td>$${Number(p.price).toFixed(2)}</td>
      <td>${p.stock}</td>
      <td><span class="status ${p.status}">${p.status.replace('-', ' ').toUpperCase()}</span></td>
      <td><button type="button" onclick="deleteAdminProduct('${p.sku}')">Remove</button></td>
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
      <td>${o.total}</td>
      <td><span class="status ${o.status}">${o.status.toUpperCase()}</span></td>
      <td>
        <select onchange="updateAdminOrderStatus('${o.id}', this.value)">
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
      <td>${c.spend}</td>
      <td><span class="status active">ACTIVE</span></td>
    </tr>
  `).join('');

  document.getElementById('kpiVendors').innerHTML = `${adminData.vendors.filter(v => v.status === 'approved').length} <span class="positive">active</span>`;
  document.getElementById('kpiProducts').innerHTML = `${adminData.products.length + 644} <span class="positive">+live</span>`;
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
document.querySelectorAll('.admin-sidebar .nav-link[data-section]').forEach(link => {
  link.addEventListener('click', () => navigateAdmin(link.dataset.section));
});

// Filters
['vendorSearch', 'vendorStatusFilter', 'adminProductSearch', 'adminProductStockFilter', 'adminOrderSearch', 'adminOrderStatusFilter'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', renderAllAdmin);
});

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
  adminData.products.unshift({
    sku: 'ALO-' + Math.floor(100 + Math.random() * 899),
    name, vendor, category, price, stock: 20, status: 'in-stock'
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
  showAdminToast('Platform settings saved!');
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
