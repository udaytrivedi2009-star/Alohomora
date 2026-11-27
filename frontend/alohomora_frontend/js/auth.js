// Alohomora Client-Side Authentication (Admin + Vendor + Google & Facebook OAuth)
const STORAGE_USERS_KEY = 'alohomora_users_v1';
const STORAGE_SESSION_KEY = 'alohomora_session_v1';

const DEFAULT_USERS = [
  { name: 'Aarav Mehta', email: 'admin@alohomora.shop', password: 'password123', role: 'admin', provider: 'Email' },
  { name: 'Riya Sharma', email: 'vendor@alohomora.shop', password: 'password123', role: 'vendor', storeName: 'Alohomora Botanicals', provider: 'Email' }
];

function getUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return [...DEFAULT_USERS];
    }
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_USERS];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
}

function createSession(user) {
  const session = {
    name: user.name,
    email: user.email,
    role: user.role,
    storeName: user.storeName || 'Alohomora Botanicals',
    provider: user.provider || 'Email',
    loggedInAt: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
  return session;
}

const byId = id => document.getElementById(id);

function showMessage(message, isError = false) {
  const box = byId('message');
  if (!box) return;
  box.textContent = message;
  box.className = `form-message ${isError ? 'error' : 'success'}`;
}

let activeRole = 'admin';

function setRole(role) {
  activeRole = role === 'vendor' ? 'vendor' : 'admin';
  const tabAdmin = byId('tabAdmin');
  const tabVendor = byId('tabVendor');
  if (tabAdmin && tabVendor) {
    tabAdmin.classList.toggle('active', activeRole === 'admin');
    tabVendor.classList.toggle('active', activeRole === 'vendor');
  }
  if (byId('loginHeading')) {
    byId('loginHeading').textContent = activeRole === 'admin' ? 'Admin Login' : 'Vendor Portal Login';
  }
  if (byId('loginSubtitle')) {
    byId('loginSubtitle').textContent = activeRole === 'admin'
      ? 'Sign in to manage platform operations & vendors'
      : 'Sign in to manage your storefront, products & payouts';
  }
  if (byId('loginSubmitBtn')) {
    byId('loginSubmitBtn').textContent = activeRole === 'admin'
      ? 'Login to Admin Dashboard'
      : 'Login to Vendor Studio';
  }
  if (byId('demoFillBtn')) {
    byId('demoFillBtn').textContent = activeRole === 'admin'
      ? '⚡ One-Click Demo Login (Admin)'
      : '⚡ One-Click Demo Login (Vendor)';
  }
}

// Role switcher listeners
if (byId('tabAdmin')) byId('tabAdmin').addEventListener('click', () => setRole('admin'));
if (byId('tabVendor')) byId('tabVendor').addEventListener('click', () => setRole('vendor'));

// Toggle password visibility
if (byId('togglePassword')) {
  byId('togglePassword').addEventListener('click', () => {
    const input = byId('password');
    input.type = input.type === 'password' ? 'text' : 'password';
  });
}

// One-click demo fill & enter
if (byId('demoFillBtn')) {
  byId('demoFillBtn').addEventListener('click', () => {
    const users = getUsers();
    const demo = users.find(u => u.role === activeRole) || DEFAULT_USERS[activeRole === 'admin' ? 0 : 1];
    byId('email').value = demo.email;
    byId('password').value = demo.password;
    showMessage(`Signed in as ${demo.name} (${activeRole.toUpperCase()}). Redirecting...`);
    createSession(demo);
    setTimeout(() => {
      window.location.href = activeRole === 'admin' ? 'admin-dashboard.html' : 'vendor-dashboard.html';
    }, 550);
  });
}

// Login Form Submit
if (byId('loginForm')) {
  byId('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = byId('email').value.trim().toLowerCase();
    const password = byId('password').value;
    const users = getUsers();
    const match = users.find(u => u.email.toLowerCase() === email && u.password === password);
    if (!match) {
      showMessage('Invalid email or password. Tip: use admin@alohomora.shop / password123 or click One-Click Demo Login.', true);
      return;
    }
    const targetRole = activeRole || match.role;
    createSession({ ...match, role: targetRole });
    showMessage(`Welcome back, ${match.name}! Unlocking ${targetRole} portal...`);
    setTimeout(() => {
      window.location.href = targetRole === 'admin' ? 'admin-dashboard.html' : 'vendor-dashboard.html';
    }, 550);
  });
}

// Signup Form Submit
if (byId('roleSelect')) {
  byId('roleSelect').addEventListener('change', e => {
    const isVendor = e.target.value === 'vendor';
    if (byId('storeName')) byId('storeName').style.display = isVendor ? 'block' : 'none';
    if (byId('setupKey')) byId('setupKey').style.display = isVendor ? 'none' : 'block';
  });
}

if (byId('signupForm')) {
  byId('signupForm').addEventListener('submit', e => {
    e.preventDefault();
    const role = byId('roleSelect').value;
    const name = byId('name').value.trim();
    const email = byId('email').value.trim().toLowerCase();
    const password = byId('password').value;
    const storeName = byId('storeName') ? byId('storeName').value.trim() : '';
    const setupKey = byId('setupKey') ? byId('setupKey').value.trim() : '';

    if (role === 'admin' && setupKey !== 'ALOHOMORA2026') {
      showMessage('Invalid Admin setup key. Use ALOHOMORA2026.', true);
      return;
    }

    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email)) {
      showMessage('An account with this email already exists. Please log in.', true);
      return;
    }

    const newUser = {
      name,
      email,
      password,
      role,
      storeName: storeName || `${name}'s Store`,
      provider: 'Email'
    };
    users.push(newUser);
    saveUsers(users);
    createSession(newUser);
    showMessage('Account created! Entering portal...');
    setTimeout(() => {
      window.location.href = role === 'admin' ? 'admin-dashboard.html' : 'vendor-dashboard.html';
    }, 600);
  });
}

// Forgot Password Form
if (byId('forgotForm')) {
  byId('forgotForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = byId('email').value.trim().toLowerCase();
    const token = btoa(email + ':' + Date.now());
    localStorage.setItem('alohomora_reset_target', email);
    showMessage('Password reset link generated!');
    if (byId('resetLinkBox')) {
      byId('resetLinkBox').innerHTML = `<a href="reset-password.html?token=${encodeURIComponent(token)}" style="display:inline-block;padding:10px 16px;background:#e8f0df;color:#1f3f25;border-radius:10px;font-weight:700;text-decoration:none;">🔑 Open Password Reset Page →</a>`;
    }
  });
}

// Reset Password Form
if (byId('resetForm')) {
  byId('resetForm').addEventListener('submit', e => {
    e.preventDefault();
    const pw = byId('password').value;
    const cpw = byId('confirmPassword').value;
    if (pw !== cpw) {
      showMessage('Passwords do not match.', true);
      return;
    }
    const targetEmail = localStorage.getItem('alohomora_reset_target') || 'admin@alohomora.shop';
    const users = getUsers();
    const idx = users.findIndex(u => u.email.toLowerCase() === targetEmail.toLowerCase());
    if (idx !== -1) {
      users[idx].password = pw;
      saveUsers(users);
    }
    showMessage('Password updated successfully! Redirecting to login...');
    setTimeout(() => { window.location.href = 'index.html'; }, 900);
  });
}

// Interactive Google & Facebook OAuth Modal
let currentOAuthProvider = 'Google';

function openOAuthModal(provider) {
  currentOAuthProvider = provider;
  const role = byId('roleSelect') ? byId('roleSelect').value : activeRole;
  const modal = byId('oauthModal');
  if (!modal) return;

  const badge = provider === 'Google'
    ? '<span class="google-mark" style="border:1px solid #ddd;">G</span>'
    : '<span class="facebook-mark">f</span>';
  byId('oauthModalTitle').innerHTML = `${badge} Continue with ${provider}`;
  if (byId('oauthTargetPortal')) {
    byId('oauthTargetPortal').textContent = role === 'admin' ? 'Admin Dashboard' : 'Vendor Studio';
  }

  const presetAccounts = [
    { name: 'Aarav Mehta', email: 'aarav.mehta@gmail.com', role },
    { name: 'Riya Sharma', email: 'riya.vendor@alohomora.shop', role }
  ];

  const list = byId('oauthAccountsList');
  list.innerHTML = presetAccounts.map(acc => `
    <div class="oauth-account-item" data-name="${acc.name}" data-email="${acc.email}">
      <div class="oauth-avatar">${acc.name.charAt(0)}</div>
      <div>
        <div style="font-weight:700;font-size:0.94rem;">${acc.name}</div>
        <div style="font-size:0.8rem;color:#666;">${acc.email} • ${provider} OAuth</div>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.oauth-account-item').forEach(el => {
    el.addEventListener('click', () => {
      completeOAuthLogin(el.dataset.name, el.dataset.email, provider, role);
    });
  });

  modal.classList.add('open');
}

function completeOAuthLogin(name, email, provider, role) {
  const users = getUsers();
  let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    user = { name, email, password: 'oauth_user', role, storeName: `${name}'s Store`, provider };
    users.push(user);
    saveUsers(users);
  }
  createSession({ ...user, role, provider });
  if (byId('oauthModal')) byId('oauthModal').classList.remove('open');
  showMessage(`Authenticated via ${provider} as ${name}. Redirecting...`);
  setTimeout(() => {
    window.location.href = role === 'admin' ? 'admin-dashboard.html' : 'vendor-dashboard.html';
  }, 500);
}

if (byId('googleOAuthBtn')) byId('googleOAuthBtn').addEventListener('click', () => openOAuthModal('Google'));
if (byId('facebookOAuthBtn')) byId('facebookOAuthBtn').addEventListener('click', () => openOAuthModal('Facebook'));
if (byId('closeOAuthModal')) byId('closeOAuthModal').addEventListener('click', () => byId('oauthModal').classList.remove('open'));
if (byId('oauthModal')) {
  byId('oauthModal').addEventListener('click', e => {
    if (e.target === byId('oauthModal')) byId('oauthModal').classList.remove('open');
  });
}
if (byId('oauthCustomForm')) {
  byId('oauthCustomForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = byId('oauthCustomName').value.trim();
    const email = byId('oauthCustomEmail').value.trim();
    const role = byId('roleSelect') ? byId('roleSelect').value : activeRole;
    completeOAuthLogin(name, email, currentOAuthProvider, role);
  });
}
