
import { Link } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import { products } from "../../../data/products";

export default function ArrivalsPage() {
  const arrivals = products.filter((product) => product.isNew);

  return (
    <div className="site-shell page-arrivals">
      <Navbar />

      <main className="page-content">
        <section className="arrivals-heading">
          <div className="arrivals-title">
            <span className="arrivals-star">★</span>

            <div>
              <h1>New Arrivals</h1>
              <p>Be the first to shop our latest collection</p>
            </div>
          </div>

          <Link to="/shop" className="alo-button">
            View All →
          </Link>
        </section>

        <section className="arrivals-layout">
          <div className="arrivals-feature">
            <img
              src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=900"
              alt="Alohomora shopping collection"
            />
          </div>

          <div className="product-grid">
            {arrivals.length > 0 ? (
              arrivals.slice(0, 6).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showWishlist
                />
              ))
            ) : (
              <div
                style={{
                  gridColumn: "1 / -1",
                  padding: 40,
                  textAlign: "center",
                }}
              >
                <h2>New products are coming soon!</h2>
                <p>Explore our existing collection in the meantime.</p>
                <Link to="/shop" className="alo-button">
                  Shop Now
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
