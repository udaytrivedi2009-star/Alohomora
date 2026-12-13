
import { Link } from "react-router-dom";
import { SearchX, House, ShoppingBag } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function NotFoundPage() {
  return (
    <div className="not-found-page">
      <Navbar />

      <main className="not-found-container">
        <div className="not-found-illustration">
          <SearchX size={75} strokeWidth={1.3} />
        </div>

        <span className="section-eyebrow">ERROR 404</span>
        <h1>Oops! Page not found.</h1>

        <p>
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back to shopping.
        </p>

        <div className="not-found-actions">
          <Link to="/" className="not-found-primary">
            <House size={17} /> Go to Homepage
          </Link>

          <Link to="/products" className="not-found-secondary">
            <ShoppingBag size={17} /> Browse Products
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
