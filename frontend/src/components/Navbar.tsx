
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  UserRound,
  Search,
  Store,
  Heart,
  LogOut,
} from "lucide-react";
import { useShop } from "../store/ShopContext";
import { useAuth } from "../store/AuthContext";

export default function Navbar() {
  const { cartCount, wishlist } = useShop();
  const { user, isAuthenticated, logout } = useAuth();

  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="customer-navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-logo" aria-label="Home">
          <Store size={27} />
        </Link>

        <nav className="navbar-links">
          <NavLink to="/" end>Home</NavLink>
          <a href="/#categories">Categories</a>
          <NavLink to="/products">Products</NavLink>
          <NavLink to="/orders">My Orders</NavLink>
          <NavLink to="/wishlist">Wishlist</NavLink>
        </nav>

        <form className="navbar-search" onSubmit={handleSearch}>
          <Search size={19} />

          <input
            type="search"
            placeholder="Search for products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        <div className="navbar-actions">
          <Link
            to="/wishlist"
            className="navbar-icon-link navbar-wishlist-icon"
            aria-label="Wishlist"
          >
            <Heart size={22} />
            {wishlist.length > 0 && (
              <span className="cart-count">{wishlist.length}</span>
            )}
          </Link>

          <Link to="/cart" className="navbar-icon-link" aria-label="Cart">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </Link>

          <Link
            to={isAuthenticated ? "/profile" : "/login"}
            className="navbar-icon-link"
            aria-label="My Profile"
          >
            <UserRound size={22} />
            <span className="login-label">
              {isAuthenticated ? user?.name || "Account" : "Login"}
            </span>
          </Link>

          {isAuthenticated && (
            <button
              type="button"
              className="navbar-icon-link navbar-logout"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={19} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
