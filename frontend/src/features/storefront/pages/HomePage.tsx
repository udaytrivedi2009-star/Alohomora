
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import { products } from "../../../data/products";

const categoryIcons: Record<string, string> = {
  Electronics: "💻",
  Fashion: "👕",
  "Home & Living": "🏠",
  Beauty: "✨",
  Sports: "⚽",
  Books: "📚",
};

export default function HomePage() {
  const navigate = useNavigate();

  const categories = Array.from(
    new Set(products.map((product) => product.category))
  );

  const featuredProducts = products
    .filter((product) => product.featured)
    .slice(0, 4);

  const latestProducts = products
    .filter((product) => product.isNew)
    .slice(0, 4);

  return (
    <div className="home-page">
      <Navbar />

      <main>
        {/* Welcome Banner */}
        <section className="home-hero">
          <div className="hero-content">
            <span className="hero-tag">WELCOME TO YOUR SHOPPING DESTINATION</span>

            <h1>
              Everything You Need,
              <br />
              <span>All in One Place.</span>
            </h1>

            <p>
              Explore a wide collection of products across your
              favourite categories. Discover something you love
              and enjoy a simple shopping experience.
            </p>

            <button
              className="hero-button"
              onClick={() => navigate("/products")}
            >
              Shop Now <ArrowRight size={18} />
            </button>
          </div>

          <div className="hero-visual">
            <div className="hero-circle">
              <span>🛍️</span>
            </div>
            <div className="hero-small-card">
              Find Your Favourite Things
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="home-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">EXPLORE OUR COLLECTION</span>
              <h2>Shop by Categories</h2>
              <p>Browse through different product categories.</p>
            </div>

            <Link to="/products" className="section-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <button
                className="category-card"
                key={category}
                onClick={() =>
                  navigate(
                    `/products?category=${encodeURIComponent(category)}`
                  )
                }
              >
                <span className="category-icon">
                  {categoryIcons[category] || "🛍️"}
                </span>
                <span className="category-name">{category}</span>
                <ArrowRight size={18} className="category-arrow" />
              </button>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section className="home-section featured-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">OUR SELECTION</span>
              <h2>Featured Products</h2>
              <p>Popular picks selected for you.</p>
            </div>

            <Link to="/products" className="section-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="home-product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Latest Products */}
        <section className="home-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">FRESH ARRIVALS</span>
              <h2>Latest Products</h2>
              <p>Discover the newest additions to our collection.</p>
            </div>

            <Link to="/products" className="section-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="home-product-grid">
            {latestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
