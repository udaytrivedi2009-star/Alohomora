
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  UserRound,
  Search,
  Heart,
  LogOut,
  Leaf,
} from "lucide-react";

import { useShop } from "../store/ShopContext";
import { useAuth } from "../store/AuthContext";

export default function Navbar() {
  const { cartCount, wishlist } = useShop();
  const { user, isAuthenticated, logout } = useAuth();

  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();

    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="alo-header">
      {/* Announcement strip */}
      <div className="alo-top-strip">
        <span>
          <Leaf size={13} />
          Thoughtful finds for everyday living
        </span>
        <span>Discover. Shop. Enjoy.</span>
      </div>

      {/* Main header */}
      <div className="alo-header-main">
        <Link to="/" className="alo-brand" aria-label="Alohomora Home">
          <img
            src="/images/alohomora-logo.png"
            alt="Alohomora Logo"
            className="alo-brand-image"
          />

          <span className="alo-brand-copy">
            <strong>Alohomora</strong>
            <small>Multi-Vendor Marketplace</small>
          </span>
        </Link>

        <form className="alo-search" onSubmit={handleSearch}>
          <Search size={19} />

          <input
            type="search"
            placeholder="Search for products, brands, or vendors..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search products, brands, or vendors"
          />

          <button type="submit">Search</button>
        </form>

        <div className="alo-header-actions">
          <Link
            to="/wishlist"
            className="alo-action"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart size={22} />
            {wishlist.length > 0 && (
              <span className="alo-count">{wishlist.length}</span>
            )}
          </Link>

          <Link
            to="/cart"
            className="alo-action"
            aria-label="Shopping cart"
            title="Shopping cart"
          >
            <ShoppingCart size={23} />
            {cartCount > 0 && (
              <span className="alo-count">{cartCount}</span>
            )}
          </Link>

          <Link
            to={isAuthenticated ? "/profile" : "/login"}
            className="alo-action alo-account"
            aria-label="My account"
            title={isAuthenticated ? user?.name || "Account" : "Login"}
          >
            <UserRound size={22} />
            <span>
              {isAuthenticated ? user?.name || "Account" : "Login"}
            </span>
          </Link>

          {isAuthenticated && (
            <button
              type="button"
              className="alo-action alo-logout"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={19} />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="alo-navigation" aria-label="Main navigation">
        <button
          type="button"
          className="alo-category-button"
          onClick={() => navigate("/shop")}
        >
          <span>☰</span>
          Categories
        </button>

        <div className="alo-nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/vendors">Vendors</NavLink>
          <NavLink to="/deals">Deals</NavLink>
          <NavLink to="/new-arrivals">New Arrivals</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/orders">My Orders</NavLink>
        </div>
      </nav>
    </header>
  );
}
