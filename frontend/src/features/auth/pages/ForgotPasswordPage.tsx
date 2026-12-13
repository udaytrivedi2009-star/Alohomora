
import { useState, type FormEvent, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import AlohomoraMascot, {
  type MascotMood,
} from "../../../components/AlohomoraMascot";

import "../../../styles/login.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailFocused, setEmailFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const mood: MascotMood = error
    ? "error"
    : info
      ? "success"
      : submitting
        ? "success"
        : isTyping
          ? "forgot-typing"
          : emailFocused
            ? "forgot-email"
            : "forgot";

  const handleEmailChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setEmail(event.target.value);
    setError("");
    setInfo("");
    setIsTyping(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setInfo("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setSubmitting(true);
      setIsTyping(false);

      /*
        BACKEND INTEGRATION REQUIRED:

        Connect your password-reset API here when your
        backend developer provides the endpoint.

        Example:
        await requestPasswordReset(trimmedEmail);
      */

      setInfo(
        "Your email address looks valid! Password reset email delivery will be available once the backend is connected."
      );
    } catch (err: unknown) {
      const message =
        err &&
        typeof err === "object" &&
        "response" in err
          ? (
              err as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;

      setError(
        message || "Unable to process your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="alo-auth-page alo-forgot-page">
      <div className="alo-auth-shell">
        <section className="alo-auth-welcome alo-forgot-welcome">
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
              WE'RE HERE TO HELP
            </span>

            <h1>
              Lost your
              <br />
              <em>way back?</em>
            </h1>

            <p>
              Don't worry! It happens to the best of us.
              Let's help you get back to discovering your
              favourite finds.
            </p>
          </div>

          <div className="alo-forgot-mascot">
            <AlohomoraMascot mood={mood} />
          </div>

          <div className="alo-welcome-bottom">
            <ShieldCheck size={17} />
            <span>
              Your account and shopping journey matter to us.
            </span>
          </div>
        </section>

        <section className="alo-auth-form-section">
          <div className="alo-form-inner alo-forgot-inner">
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
              <span className="alo-form-kicker">
                ACCOUNT RECOVERY
              </span>

              <h2>Forgot Password?</h2>

              <p>
                Enter the email address linked to your
                Alohomora account.
              </p>
            </div>

            <form
              className="alo-login-form alo-forgot-form"
              onSubmit={handleSubmit}
            >
              <div className="alo-field">
                <label htmlFor="forgot-email">
                  Email Address
                </label>

                <div className="alo-input-wrap">
                  <Mail
                    size={19}
                    className="alo-input-icon"
                  />

                  <input
                    id="forgot-email"
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={handleEmailChange}
                    onFocus={() => {
                      setEmailFocused(true);
                      setIsTyping(false);
                    }}
                    onBlur={() => {
                      setEmailFocused(false);
                      setIsTyping(false);
                    }}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {error && (
                <p
                  className="alo-login-error"
                  role="alert"
                >
                  {error}
                </p>
              )}

              {info && (
                <p
                  className="alo-forgot-success"
                  role="status"
                >
                  {info}
                </p>
              )}

              <button
                type="submit"
                className="alo-login-submit"
                disabled={submitting}
              >
                <span>
                  {submitting
                    ? "Processing..."
                    : "Send Reset Link"}
                </span>

                {!submitting && (
                  <ArrowRight size={19} />
                )}
              </button>
            </form>

            <p className="alo-signup-prompt alo-forgot-back">
              Remembered your password?{" "}
              <Link to="/login">
                Back to Login
              </Link>
            </p>

            <p className="alo-form-footer">
              Your account security is important to us.
              We'll help you recover access safely.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
