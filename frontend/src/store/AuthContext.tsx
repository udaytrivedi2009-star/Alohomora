import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import type { ReactNode } from "react";
import {
  getCurrentCustomer,
  loginCustomer,
  loginWithFirebase,
} from "../api/authApi";
import { auth } from "../firebase";

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  socialLogin: (provider: "google" | "facebook") => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function normalizeUser(raw: any): AuthUser {
  return {
    id: raw?.id || raw?._id,
    name: raw?.name || "",
    email: raw?.email || "",
    phone: raw?.phone || "",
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

function clearAuth() {
  localStorage.removeItem("customer-token");
  localStorage.removeItem("customer-user");
  localStorage.removeItem("customer-profile");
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

      setUser(normalized);
      saveUser(normalized);
    } catch (error: any) {
      if (error?.response?.status === 401) {
        clearAuth();
        setUser(null);
      }

      throw error;
    }
  };

  useEffect(() => {
    refreshUser()
      .catch((error) => {
        console.error("Unable to refresh customer session:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (email: string, password: string) => {
    const response = await loginCustomer({ email, password });

    if (!response.token || !response.user) {
      throw new Error("The backend returned an incomplete login response.");
    }

    const normalized = normalizeUser(response.user);

    localStorage.setItem("customer-token", response.token);
    setUser(normalized);
    saveUser(normalized);
  };

  const socialLogin = async (providerName: "google" | "facebook") => {
    const provider =
      providerName === "google"
        ? new GoogleAuthProvider()
        : new FacebookAuthProvider();

    if (providerName === "facebook") {
      provider.addScope("email");
    }

    const credential = await signInWithPopup(auth, provider);
    const idToken = await credential.user.getIdToken();
    const response = await loginWithFirebase(idToken);

    if (!response.token || !response.user) {
      throw new Error("The backend returned an incomplete social login response.");
    }

    const normalized = normalizeUser(response.user);
    localStorage.setItem("customer-token", response.token);
    setUser(normalized);
    saveUser(normalized);
  };

  const logout = () => {
    clearAuth();
    setUser(null);
    signOut(auth).catch(() => {});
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
