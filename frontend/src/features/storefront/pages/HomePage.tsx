
import { Link } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import { products } from "../../../data/products";

const categories = [
  { name: "FASHION", icon: "♧", category: "Fashion" },
  { name: "ELECTRONICS", icon: "♬", category: "Electronics" },
  { name: "HOME & LIVING", icon: "⌂", category: "Home & Living" },
  { name: "BEAUTY & CARE", icon: "❀", category: "Beauty" },
  { name: "BOOKS & STATIONERY", icon: "▤", category: "Books" },
  { name: "SPORTS & FITNESS", icon: "⚒", category: "Sports" },
  { name: "Toys & Games", icon: "♟", category: "Toys & Games" },
  { name: "Gift & More", icon: "🎁", category: "Gift & More" },
];

export default function HomePage() {
  const trending = products.slice(0, 5);

  return (
    <div className="site-shell page-home">
      <Navbar />

      <main className="page-content">

        {/* HERO SECTION */}
        <section className="home-hero">
          <div
            className="home-hero-main"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1400')",
            }}
          >
            <div className="hero-copy">
              <h1>
                A Sustainable
                <br />
                Lifestyle Marketplace
              </h1>

              <p>
                DISCOVER UNIQUE PRODUCTS FROM TRUSTED VENDORS
              </p>

              <p>
                ACROSS FASHION, HOME, BEAUTY, TECH AND MORE.
              </p>

              <div className="hero-buttons">
                <Link to="/shop" className="alo-button dark">
                  SHOP NOW →
                </Link>

                <Link to="/vendors" className="alo-button">
                  EXPLORE VENDORS
                </Link>
              </div>
            </div>
          </div>

          <div className="hero-benefits">
            <div className="benefit">
              <span className="benefit-icon">♧</span>
              <div>
                <strong>Multi-Vendor</strong>
                <small>Shop from verified sellers</small>
              </div>
            </div>

            <div className="benefit">
              <span className="benefit-icon">♢</span>
              <div>
                <strong>Secure Payments</strong>
                <small>Safe and trusted transactions</small>
              </div>
            </div>

            <div className="benefit">
              <span className="benefit-icon">♧</span>
              <div>
                <strong>Fast Delivery</strong>
                <small>Across India</small>
              </div>
            </div>

            <div className="benefit">
              <span className="benefit-icon">↻</span>
              <div>
                <strong>Easy Returns</strong>
                <small>Hassle-free shopping</small>
              </div>
            </div>
          </div>
        </section>

        {/* CATEGORY SECTION */}
        <section className="category-strip">
          {categories.map((category) => (
            <Link
              to={`/shop?category=${encodeURIComponent(category.category)}`}
              className="category-tile"
              key={category.name}
            >
              <span className="category-icon">
                {category.icon}
              </span>

              <span>{category.name}</span>
            </Link>
          ))}
        </section>

        {/* TRENDING PRODUCTS */}
        <section className="trending-section">
          <div className="section-heading">
            <h2>🌿 Trending This Week</h2>

            <Link to="/shop" className="view-all">
              View All →
            </Link>
          </div>

          <div className="trending-row">
            {trending.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                buttonLabel="ADD TO CART"
              />
            ))}
          </div>

          {trending.length === 0 && (
            <p className="empty-products">
              Products will appear here soon.
            </p>
          )}
        </section>

      </main>

      <Footer />
    </div>
  );
}
