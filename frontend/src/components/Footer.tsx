
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer
      id="about"
      style={{
        padding: "25px",
        background: "#b9dfd2",
        textAlign: "center",
      }}
    >
      <h2 style={{ margin: "0 0 8px", color: "#315b3d" }}>
        Alohomora
      </h2>

      <p>
        Your multi-vendor marketplace for fashion, home, beauty,
        technology and more.
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "20px",
          margin: "18px 0",
        }}
      >
        <Link to="/">Home</Link>
        <Link to="/shop">Shop</Link>
        <Link to="/vendors">Vendors</Link>
        <Link to="/orders">My Orders</Link>
        <Link to="/wishlist">Wishlist</Link>
        <Link to="/login">My Account</Link>
      </div>

      <small>
        © {new Date().getFullYear()} Alohomora. All rights reserved.
      </small>
    </footer>
  );
}
