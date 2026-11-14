
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="customer-footer">
      <div className="footer-content">
        <div className="footer-about">
          <h3>About Us</h3>
          <p>
            A convenient place to discover and shop products
            across different categories.
          </p>
        </div>

        <div>
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/orders">My Orders</Link>
        </div>

        <div>
          <h4>Customer Support</h4>
          <Link to="/login">My Account</Link>
          <a href="mailto:support@example.com">Contact Us</a>
          <a href="mailto:support@example.com">Help & Support</a>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} All rights reserved.
      </div>
    </footer>
  );
}
