
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  getCurrentCustomer,
  loginCustomer,
  loginWithFirebase,
} from "../api/authApi";

import {
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  linkWithCredential,
} from "firebase/auth";

import type { OAuthCredential, User } from "firebase/auth";

import { auth } from "../firebase";

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

type SocialProvider = "google" | "facebook";

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  socialLogin: (provider: SocialProvider) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function normalizeUser(raw: any): AuthUser {
  return {
    id: raw?.id || raw?._id || raw?.uid,
    name: raw?.name || raw?.displayName || "",
    email: raw?.email || "",
    phone: raw?.phone || raw?.phoneNumber || "",
    role: raw?.role || "customer",
  };
}

function saveUser(user: AuthUser) {
  localStorage.setItem("customer-user", JSON.stringify(user));

  localStorage.setItem(
    "customer-profile",
    JSON.stringify({
      name: user.name,
      email: user.email,
      phone: user.phone || "",
    })
  );
}

function saveBackendSession(response: any) {
  if (!response?.token || !response?.user) {
    throw new Error("The backend returned an incomplete login response.");
  }

  if (response.user.role !== "customer") {
    throw new Error("This account is not authorised for customer access.");
  }

  const normalized = normalizeUser(response.user);

  localStorage.setItem("customer-token", response.token);
  saveUser(normalized);

  return normalized;
}

function clearAuth() {
  localStorage.removeItem("customer-token");
  localStorage.removeItem("customer-user");
  localStorage.removeItem("customer-profile");
}

async function completeFirebaseLogin(firebaseUser: User) {
  const idToken = await firebaseUser.getIdToken();
  const response = await loginWithFirebase(idToken);

  return saveBackendSession(response);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem("customer-user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token = localStorage.getItem("customer-token");

    if (!token) {
      setUser(null);
      return;
    }

    try {
      const response = await getCurrentCustomer();
      const normalized = normalizeUser(response.user);

      if (normalized.role !== "customer") {
        throw new Error("This account is not authorised for customer access.");
      }

      setUser(normalized);
      saveUser(normalized);
    } catch (error: any) {
      if (error?.response?.status === 401 ||
          error?.response?.status === 403) {
        clearAuth();
        setUser(null);
      }

      throw error;
    }
  };

  // Restore the backend session when the application starts.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async () => {
      try {
        if (localStorage.getItem("customer-token")) {
          await refreshUser();
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Unable to restore customer session:", error);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // Email and password login through the backend.
  const login = async (email: string, password: string) => {
    const response = await loginCustomer({ email, password });
    const normalized = saveBackendSession(response);

    setUser(normalized);
  };

  // Google and Facebook login through Firebase and backend.
  const socialLogin = async (provider: SocialProvider) => {
    let authProvider;

    if (provider === "google") {
      authProvider = new GoogleAuthProvider();
    } else {
      authProvider = new FacebookAuthProvider();
      authProvider.addScope("email");
    }

    try {
      const result = await signInWithPopup(auth, authProvider);
      const normalized = await completeFirebaseLogin(result.user);

      setUser(normalized);
    } catch (error: any) {
      if (
        provider === "facebook" &&
        error?.code === "auth/account-exists-with-different-credential"
      ) {
        const pendingCredential: OAuthCredential | null =
          FacebookAuthProvider.credentialFromError(error);

        if (!pendingCredential) {
          throw new Error("Unable to retrieve Facebook credentials.");
        }

        const googleResult = await signInWithPopup(
          auth,
          new GoogleAuthProvider()
        );

        const existingEmail = googleResult.user.email?.toLowerCase();
        const facebookEmail = error.customData?.email?.toLowerCase();

        if (
          existingEmail &&
          facebookEmail &&
          existingEmail !== facebookEmail
        ) {
          await signOut(auth);
          throw new Error(
            "Please use the same email address for Google and Facebook."
          );
        }

        const linkedResult = await linkWithCredential(
          googleResult.user,
          pendingCredential
        );

        const normalized = await completeFirebaseLogin(linkedResult.user);

        setUser(normalized);
        return;
      }

      throw error;
    }
  };

  const logout = () => {
    clearAuth();
    setUser(null);

    signOut(auth).catch((error) => {
      console.error("Firebase logout failed:", error);
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        socialLogin,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
