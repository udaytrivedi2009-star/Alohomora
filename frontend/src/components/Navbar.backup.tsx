
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  UserRound,
  Search,
  Heart,
  LogOut,
  Store,
} from "lucide-react";

import { useShop } from "../store/ShopContext";
import { useAuth } from "../store/AuthContext";
import ScrollReveal from "./ScrollReveal";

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
    <>
      <ScrollReveal />

      <header className="site-header">
        <div className="header-top">
          <Link
            to="/"
            className="brand"
            aria-label="Alohomora Home"
          >
            <span className="brand-mark">
              <Store size={27} strokeWidth={2} />
            </span>

            <span className="brand-copy">
              <span className="brand-name">Alohomora</span>
              <span className="brand-tagline">
                Multi-Vendor Marketplace
              </span>
            </span>
          </Link>

          <form className="search-box" onSubmit={handleSearch}>
            <Search size={19} />

            <input
              type="search"
              placeholder="Search for products, brands, or vendors..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search products, brands, or vendors"
            />
          </form>

          <div className="header-actions">
            <Link
              to="/wishlist"
              className="header-action"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart size={22} />

              {wishlist.length > 0 && (
                <span className="cart-count">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="header-action"
              aria-label="Shopping Cart"
              title="Shopping Cart"
            >
              <ShoppingCart size={22} />

              {cartCount > 0 && (
                <span className="cart-count">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              to={isAuthenticated ? "/profile" : "/login"}
              className="header-action account-action"
              aria-label="My Account"
              title={
                isAuthenticated
                  ? user?.name || "Account"
                  : "Login"
              }
            >
              <UserRound size={22} />
              <span className="account-label">
                {isAuthenticated ? user?.name || "Account" : "Login"}
              </span>
            </Link>

            {isAuthenticated && (
              <button
                type="button"
                className="header-action"
                onClick={handleLogout}
                title="Logout"
                aria-label="Logout"
              >
                <LogOut size={19} />
              </button>
            )}
          </div>
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          <button
            type="button"
            className="category-menu"
            onClick={() => navigate("/shop")}
          >
            <span aria-hidden="true">☰</span>
            Categories
          </button>

          <div className="nav-links">
            <NavLink to="/" end>
              Home
            </NavLink>

            <NavLink to="/shop">
              Shop
            </NavLink>

            <NavLink to="/vendors">
              Vendors
            </NavLink>

            <NavLink to="/deals">
              Deals
            </NavLink>

            <NavLink to="/new-arrivals">
              New Arrivals
            </NavLink>

            <NavLink to="/about">
              About
            </NavLink>

            <NavLink to="/orders">
              My Orders
            </NavLink>
          </div>
        </nav>
      </header>
    </>
  );
}
