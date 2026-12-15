
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';

import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

import { firebaseConfig, API_BASE_URL } from './firebase-config.js';

const firebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp(firebaseConfig);

const auth = getAuth(firebaseApp);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const facebookProvider = new FacebookAuthProvider();
facebookProvider.addScope('email');

const byId = (id) => document.getElementById(id);

function showMessage(text, isError = false) {
  const box = byId('message');
  if (!box) return;

  box.textContent = text;
  box.className = `form-message ${isError ? 'error' : 'success'}`;
}

const isSignup = Boolean(byId('signupForm'));

const selectedRole = () => {
  if (isSignup) {
    return byId('roleSelect')?.value || 'vendor';
  }

  return byId('tabVendor')?.classList.contains('active')
    ? 'vendor'
    : 'admin';
};

async function authenticate(providerName) {
  const buttonIds = ['googleOAuthBtn', 'facebookOAuthBtn'];

  buttonIds.forEach((id) => {
    const button = byId(id);
    if (button) button.disabled = true;
  });

  try {
    const provider =
      providerName === 'Google' ? googleProvider : facebookProvider;

    const result = await signInWithPopup(auth, provider);
    const idToken = await result.user.getIdToken();

    const response = await fetch(`${API_BASE_URL}/api/auth/firebase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idToken,
        intent: isSignup ? 'signup' : 'login',
        requestedRole: selectedRole(),
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || `Backend authentication failed (${response.status}).`
      );
    }

    const user = data.user;

    if (!user?.role) {
      throw new Error('Backend response did not include a user role.');
    }

    localStorage.setItem(
      'alohomora_session_v1',
      JSON.stringify({
        id: user.id,
        firebaseUid: user.firebaseUid,
        name: user.name,
        email: user.email,
        role: user.role,
        provider: user.provider,
        photoURL: user.photoURL || '',
        storeName: user.storeName || '',
        loggedInAt: new Date().toISOString(),
      })
    );

    showMessage(`Welcome, ${user.name}! Redirecting...`);

    window.location.href =
      user.role === 'admin'
        ? 'admin-dashboard.html'
        : user.role === 'vendor'
          ? 'vendor-dashboard.html'
          : 'index.html';

  } catch (error) {
    console.error(`${providerName} sign-in failed:`, error);

    let help = error?.message || 'Please try again.';

    if (error?.code === 'auth/unauthorized-domain') {
      help = 'This domain is not authorized in Firebase. Add 127.0.0.1 in Firebase Authentication > Settings > Authorized domains.';
    } else if (error?.code === 'auth/popup-closed-by-user') {
      help = 'The sign-in popup was closed before authentication completed.';
    } else if (
      error?.code === 'auth/account-exists-with-different-credential'
    ) {
      help = 'An account already exists with this email using another sign-in method.';
    } else if (String(error?.message || '').includes('Failed to fetch')) {
      help = 'Cannot reach the backend. Make sure it is running on port 5000.';
    }

    showMessage(help, true);

  } finally {
    buttonIds.forEach((id) => {
      const button = byId(id);
      if (button) button.disabled = false;
    });
  }
}

byId('googleOAuthBtn')?.addEventListener('click', () => {
  authenticate('Google');
});

byId('facebookOAuthBtn')?.addEventListener('click', () => {
  authenticate('Facebook');
});
