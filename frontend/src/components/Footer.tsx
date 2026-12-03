
import { Link } from "react-router-dom";

import BrandLogo from "./BrandLogo";
import "../styles/home-additions.css";

export default function Footer() {
  return (
    <footer className="alo-footer">
      <div className="alo-footer-grid">

        {/* BRAND */}
        <div className="alo-footer-brand">
          <Link to="/" className="alo-footer-logo" aria-label="Alohomora home">
            <BrandLogo />
          </Link>

          <p>
            Discover thoughtful finds from trusted sellers.
            A little joy in every order.
          </p>

          <div className="alo-footer-socials">
            {/* Facebook */}
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v1.8H7V13h2.8v8z"
                />
              </svg>
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="17.5" cy="6.8" r="1.2" fill="currentColor" />
              </svg>
            </a>

            {/* YouTube */}
            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.6A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.6 8.9.6 8.9.6s7 0 8.9-.6a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.5v-7l6 3.5z"
                />
              </svg>
            </a>
          </div>
        </div>

        {/* SHOP */}
        <div className="alo-footer-column">
          <h3>Shop</h3>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/vendors">Vendors</Link>
          <Link to="/deals">Deals</Link>
          <Link to="/new-arrivals">New Arrivals</Link>
        </div>

        {/* CUSTOMER CARE */}
        <div className="alo-footer-column">
          <h3>Customer Care</h3>
          <Link to="/orders">My Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/shipping-returns">Shipping &amp; Returns</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        {/* SELL WITH US */}
        <div className="alo-footer-column">
          <h3>Sell With Us</h3>
          <Link to="/become-seller">Become a Seller</Link>
          <Link to="/vendor/login">Vendor Login</Link>
          <Link to="/seller-guide">Seller Guide</Link>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="alo-footer-bottom">
        <p>© 2026 Alohomora. All rights reserved.</p>

        <div>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
