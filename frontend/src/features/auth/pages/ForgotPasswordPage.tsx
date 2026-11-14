
import { useState } from "react";
import { Link } from "react-router-dom";
import "../../../styles/forgot-password.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSuccess("Your reset request has been validated successfully!");
  };

  return (
    <div className="forgot-page">
      <div className="forgot-container">

        <div className="forgot-welcome">
          <span className="forgot-label">E-SHOP SUPPORT</span>

          <h1>Forgot Your Password?</h1>

          <h2>Don't worry, we've got you.</h2>

          <div className="forgot-divider"></div>

          <p>
            Enter the email address associated with your account.
            We'll help you get back to shopping.
          </p>

          <div className="forgot-illustration">
            <span>🔐</span>
          </div>

          <div className="forgot-footer">
            Your everyday shopping destination.
          </div>
        </div>

        <div className="forgot-form-section">

          <div className="forgot-brand">
            <span className="forgot-brand-icon">🛒</span>
            <span>E-Shop</span>
          </div>

          <h2>Reset Your Password</h2>

          <p className="forgot-subtitle">
            Enter your registered email address to continue.
          </p>

          <form onSubmit={handleSubmit} className="forgot-form">

            <label htmlFor="resetEmail">Email Address</label>

            <input
              id="resetEmail"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
                setSuccess("");
              }}
            />

            {error && <p className="forgot-error">{error}</p>}

            {success && <p className="forgot-success">{success}</p>}

            <button type="submit" className="forgot-button">
              Send Reset Link
            </button>

          </form>

          <Link to="/login" className="back-to-login">
            ← Back to Login
          </Link>

        </div>
      </div>
    </div>
  );
}
