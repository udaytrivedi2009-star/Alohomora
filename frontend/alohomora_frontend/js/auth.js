// Alohomora Authentication (Admin + Vendor + Google & Facebook OAuth)
const STORAGE_USERS_KEY = 'alohomora_users_v1';
const STORAGE_SESSION_KEY = 'alohomora_session_v1';

const DEFAULT_USERS = [
  { name: 'Aarav Mehta', email: 'admin@alohomora.shop', password: 'password123', role: 'admin', provider: 'Email' },
  { name: 'Riya Sharma', email: 'vendor@alohomora.shop', password: 'password123', role: 'vendor', storeName: 'Alohomora Botanicals', provider: 'Email' }
];

const ROLE_SPEECH_PHRASES = {
  admin: [
    'Overseeing 42 verified stores and marketplace growth.',
    'Reviewing pending vendor applications and global orders.',
    'Tracking platform commissions, analytics, and payouts.'
  ],
  vendor: [
    'Manage your storefront catalog, pricing, and orders.',
    'Track inventory levels and restock items in one click.',
    'Monitor store analytics and withdraw earnings anytime.'
  ]
};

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
let speechIndex = 0;
let speechTimer = null;

function updateMascotSpeech(immediate = false) {
  const speechEl = byId('mascotSpeechText');
  if (!speechEl) return;
  const phrases = ROLE_SPEECH_PHRASES[activeRole] || ROLE_SPEECH_PHRASES.admin;
  const nextText = phrases[speechIndex % phrases.length];

  if (immediate) {
    speechEl.textContent = nextText;
    return;
  }

  speechEl.classList.add('fading');
  setTimeout(() => {
    speechEl.textContent = nextText;
    speechEl.classList.remove('fading');
  }, 220);
}

function startMascotSpeechCycle() {
  if (speechTimer) clearInterval(speechTimer);
  speechIndex = 0;
  updateMascotSpeech(true);
  speechTimer = setInterval(() => {
    speechIndex = (speechIndex + 1) % ROLE_SPEECH_PHRASES[activeRole].length;
    updateMascotSpeech(false);
  }, 3600);
}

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
  startMascotSpeechCycle();
}

// Initialize mascot speech on login page
if (byId('mascotSpeechText')) {
  startMascotSpeechCycle();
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

// Login Form Submit
if (byId('loginForm')) {
  byId('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = byId('email').value.trim().toLowerCase();
    const password = byId('password').value;
    const users = getUsers();
    const match = users.find(u => u.email.toLowerCase() === email && u.password === password);
    if (!match) {
      showMessage('Invalid email or password. Please check your credentials and try again.', true);
      return;
    }
    const targetRole = activeRole || match.role;
    createSession({ ...match, role: targetRole });
    showMessage(`Welcome back, ${match.name}. Redirecting to ${targetRole} portal...`);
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
    showMessage('Account created. Entering portal...');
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
    showMessage('Password reset link generated.');
    if (byId('resetLinkBox')) {
      byId('resetLinkBox').innerHTML = `<a href="reset-password.html?token=${encodeURIComponent(token)}" style="display:inline-block;padding:10px 16px;background:#e8f0df;color:#1f3f25;border-radius:10px;font-weight:700;text-decoration:none;">Open Password Reset Page</a>`;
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
    showMessage('Password updated successfully. Redirecting to login...');
    setTimeout(() => { window.location.href = 'index.html'; }, 900);
  });
}

// Social authentication is implemented in js/firebase-auth.js using Firebase Authentication.
