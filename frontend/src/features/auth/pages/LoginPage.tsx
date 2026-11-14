
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  ShoppingCart,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  Package,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../../../store/AuthContext";
import "../../../styles/login.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setSubmitting(true);
      await login(email.trim(), password);

      const destination = location.state?.from || "/";
      navigate(destination, { replace: true });
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to login. Please check your credentials and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <section className="auth-welcome">
          <div className="welcome-content">
            <span className="welcome-tag">WELCOME TO E-SHOP</span>

            <h1>Welcome to<br />E-Shop</h1>

            <h3>Shop smarter,<br />live better.</h3>

            <div className="welcome-line" />

            <p>
              Explore your favourite categories, discover
              exciting products and enjoy a simple shopping
              experience.
            </p>
          </div>

          <div className="shopping-illustration">
            <div className="illustration-circle circle-one" />
            <div className="illustration-circle circle-two" />
            <Package className="floating-package" size={48} />

            <div className="shopping-cart-art">
              <ShoppingCart size={155} strokeWidth={1.3} />
            </div>

            <Sparkles className="floating-sparkle" size={27} />
          </div>

          <p className="welcome-footer">
            Your everyday shopping destination.
          </p>
        </section>

        <section className="auth-form-section">
          <div className="auth-brand">
            <div className="brand-icon">
              <ShoppingCart size={25} />
            </div>
            <span>E-Shop</span>
          </div>

          <div className="auth-heading">
            <h2>Customer Login</h2>
            <p>Please login to continue</p>
          </div>

          <form className="auth-form" onSubmit={handleLogin}>
            <div className="auth-field">
              <label htmlFor="customer-email">Email address</label>

              <div className="auth-input">
                <Mail size={18} />
                <input
                  id="customer-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="customer-password">Password</label>

              <div className="auth-input">
                <LockKeyhole size={18} />
                <input
                  id="customer-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="forgot-row">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            {error && (
              <p className="auth-error" role="alert">{error}</p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="auth-divider">
            <span />
            <p>Or Login with</p>
            <span />
          </div>

          <div className="social-buttons">
            <button
              type="button"
              onClick={() => setError("Google login is not connected yet.")}
            >
              <span className="google-symbol">G</span>
              Google
            </button>

            <button
              type="button"
              onClick={() => setError("Facebook login is not connected yet.")}
            >
              <span className="facebook-symbol">f</span>
              Facebook
            </button>
          </div>

          <p className="auth-signup">
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
