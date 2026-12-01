
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Leaf,
} from "lucide-react";

import { registerCustomer } from "../../../api/authApi";
import AlohomoraMascot, {
  type MascotMood,
} from "../../../components/AlohomoraMascot";

import "../../../styles/login.css";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  // Mascot reactions
  const mood: MascotMood = error
    ? "error"
    : success || submitting
      ? "success"
      : passwordFocused
        ? showPassword
          ? "peeking"
          : "password"
        : emailFocused
          ? "email"
          : "register";

  // Handle form input changes
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Handle registration
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const {
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
    } = formData;

    if (
      !fullName.trim() ||
      !email.trim() ||
      !mobile.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all the fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    const mobileRegex = /^[6-9]\d{9}$/;

    if (!mobileRegex.test(mobile.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);

      await registerCustomer({
        name: fullName.trim(),
        email: email.trim(),
        password: password,
        role: "customer",
      });

      setSuccess("Account created successfully! Redirecting to login...");

      window.setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1200);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="alo-auth-page">
      <div className="alo-auth-shell">

        {/* LEFT WELCOME PANEL */}
        <section className="alo-auth-welcome alo-register-welcome">

          <Link to="/" className="alo-auth-logo">
            <span className="alo-logo-mark">
              <Leaf size={24} />
            </span>

            <span>
              <strong>Alohomora</strong>
              <small>Discover something wonderful</small>
            </span>
          </Link>

          <div className="alo-welcome-copy">
            <span className="alo-welcome-eyebrow">
              <span className="alo-eyebrow-dot" />
              YOUR JOURNEY BEGINS HERE
            </span>

            <h1>
              Create your
              <br />
              <em>own story.</em>
            </h1>

            <p>
              Join Alohomora and discover a world of amazing products
              from stores you will love.
            </p>
          </div>

          {/* MASCOT */}
          <div className="alo-register-mascot">
            <AlohomoraMascot mood={mood} />
          </div>

          <div className="alo-welcome-bottom">
            <Leaf size={15} />
            <span>A little magic in every discovery.</span>
          </div>
        </section>

        {/* RIGHT REGISTRATION PANEL */}
        <section className="alo-auth-form-section">
          <div className="alo-form-inner alo-register-inner">

            {/* MOBILE BRAND */}
            <Link to="/" className="alo-mobile-brand">
              <span className="alo-logo-mark">
                <Leaf size={21} />
              </span>
              <strong>Alohomora</strong>
            </Link>

            {/* FORM HEADING */}
            <div className="alo-form-heading">
              <span className="alo-form-kicker">
                <span className="alo-eyebrow-dot" />
                JOIN OUR COMMUNITY
              </span>

              <h2>Create Account</h2>

              <p>Enter your details to get started.</p>
            </div>

            {/* REGISTRATION FORM */}
            <form
              className="alo-login-form alo-register-form"
              onSubmit={handleSubmit}
            >

              {/* FULL NAME */}
              <div className="alo-field">
                <label htmlFor="fullName">Full Name</label>

                <div className="alo-input-wrap">
                  <UserRound
                    size={18}
                    className="alo-input-icon"
                  />

                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div className="alo-field">
                <label htmlFor="email">Email Address</label>

                <div className="alo-input-wrap">
                  <Mail
                    size={18}
                    className="alo-input-icon"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* MOBILE NUMBER */}
              <div className="alo-field">
                <label htmlFor="mobile">Mobile Number</label>

                <div className="alo-input-wrap">
                  <Phone
                    size={18}
                    className="alo-input-icon"
                  />

                  <input
                    id="mobile"
                    type="tel"
                    name="mobile"
                    placeholder="Enter your 10-digit mobile number"
                    value={formData.mobile}
                    onChange={handleChange}
                    autoComplete="tel"
                    maxLength={10}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="alo-field">
                <label htmlFor="password">Password</label>

                <div className="alo-input-wrap">
                  <LockKeyhole
                    size={18}
                    className="alo-input-icon"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    className="alo-password-toggle"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="alo-field">
                <label htmlFor="confirmPassword">
                  Confirm Password
                </label>

                <div className="alo-input-wrap">
                  <LockKeyhole
                    size={18}
                    className="alo-input-icon"
                  />

                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <p className="alo-login-error" role="alert">
                  {error}
                </p>
              )}

              {/* SUCCESS MESSAGE */}
              {success && (
                <p className="alo-register-success" role="status">
                  {success}
                </p>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="alo-login-submit"
                disabled={submitting || Boolean(success)}
              >
                {submitting ? (
                  "Creating Account..."
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* LOGIN LINK */}
            <p className="alo-signup-prompt">
              Already have an account?{" "}
              <Link to="/login">Login</Link>
            </p>

            <p className="alo-form-footer">
              By creating an account, you agree to our Terms
              of Service and Privacy Policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
