
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../../store/AuthContext";
import AlohomoraMascot, {
  type MascotMood,
} from "../../../components/AlohomoraMascot";
import "../../../styles/login.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login, socialLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const mood: MascotMood = error
    ? "error"
    : submitting
      ? "success"
      : passwordFocused
        ? showPassword
          ? "peeking"
          : "password"
        : emailFocused
          ? "email"
          : "idle";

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
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : err instanceof Error
            ? err.message
            : undefined;

      setError(
        message ||
          "Unable to login. Please check your credentials and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocialLogin = async (provider: "google" | "facebook") => {
    setError("");
    try {
      setSubmitting(true);
      await socialLogin(provider);
      const destination = location.state?.from || "/";
      navigate(destination, { replace: true });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to sign in with ${provider}. Please try again.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="alo-auth-page">
      <div className="alo-auth-shell">
        <section className="alo-auth-welcome">
          <Link to="/" className="alo-auth-logo">
            <span className="alo-logo-mark">
              <img
                src="/images/alohomora-logo.png"
                alt="Alohomora Logo"
                className="alo-logo-image"
              />
            </span>

            <span>
              <strong>Alohomora</strong>
              <small>Multi-Vendor Marketplace</small>
            </span>
          </Link>

          <div className="alo-welcome-copy">
            <span className="alo-welcome-eyebrow">
              <span className="alo-eyebrow-dot" />
              A LITTLE JOY IN EVERY ORDER
            </span>

            <h1>
              Good to see
              <br />
              you <em>again.</em>
            </h1>

            <p>
              Your favourite finds, trusted sellers and little everyday joys
              are just a sign-in away.
            </p>
          </div>

          <div
            className={`alo-mascot-interaction ${
              emailFocused ? "mascot-email" : ""
            }`}
          >
            <AlohomoraMascot mood={mood} />
          </div>

          <div className="alo-welcome-bottom">
            <ShieldCheck size={17} />
            <span>Thoughtful finds for everyday living.</span>
          </div>
        </section>

        <section className="alo-auth-form-section">
          <div className="alo-form-inner">
            <Link to="/" className="alo-mobile-brand">
              <span className="alo-logo-mark">
                <img
                  src="/images/alohomora-logo.png"
                  alt="Alohomora Logo"
                  className="alo-logo-image"
                />
              </span>
              <strong>Alohomora</strong>
            </Link>

            <div className="alo-form-heading">
              <span className="alo-form-kicker">WELCOME BACK</span>
              <h2>Customer Login</h2>
              <p>Sign in to continue your shopping journey.</p>
            </div>

            <div className="alo-login-portals" aria-label="Login portal">
              <button
                type="button"
                className="alo-portal-option is-active"
                aria-current="page"
              >
                <span>🛍️</span>
                Customer
              </button>

              <button type="button" className="alo-portal-option">
                <span>🏬</span>
                Vendor
              </button>

              <button type="button" className="alo-portal-option">
                <span>🛡️</span>
                Admin
              </button>
            </div>

            <form className="alo-login-form" onSubmit={handleLogin}>
              <div className="alo-field">
                <label htmlFor="customer-email">Email Address</label>

                <div
                  className={`alo-input-wrap ${
                    emailFocused ? "is-focused" : ""
                  }`}
                >
                  <Mail size={19} className="alo-input-icon" />

                  <input
                    id="customer-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="alo-field">
                <label htmlFor="customer-password">Password</label>

                <div className="alo-input-wrap">
                  <LockKeyhole size={19} className="alo-input-icon" />

                  <input
                    id="customer-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="alo-password-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <div className="alo-forgot-row">
                <Link to="/forgot-password">Forgot password?</Link>
              </div>

              {error && (
                <p className="alo-login-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="alo-login-submit"
                disabled={submitting}
              >
                <span>
                  {submitting ? "Signing you in..." : "Login to Your Account"}
                </span>
                {!submitting && <ArrowRight size={19} />}
              </button>
            </form>

            <div className="alo-login-divider">
              <span />
              <p>OR CONTINUE WITH</p>
              <span />
            </div>

            <div className="alo-social-buttons">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSocialLogin("google")}
              >
                <span className="alo-google-icon">G</span>
                Google
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSocialLogin("facebook")}
              >
                <span className="alo-facebook-icon">f</span>
                Facebook
              </button>
            </div>

            <p className="alo-signup-prompt">
              New to Alohomora? <Link to="/register">Create an account</Link>
            </p>

            <p className="alo-form-footer">
              By continuing, you agree to our Terms of Service and Privacy
              Policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
