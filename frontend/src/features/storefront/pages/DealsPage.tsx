
import { Link } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import { products } from "../../../data/products";

export default function DealsPage() {
  const deals = products.filter(
    (product) =>
      product.oldPrice !== undefined &&
      product.oldPrice > product.price
  );

  return (
    <div className="site-shell page-deals">
      <Navbar />

      <main className="page-content">
        <section className="deals-heading">
          <div className="deals-title-wrap">
            <span className="deals-symbol">🔥</span>
            <div>
              <h1>Hot Deals</h1>
              <p>Grab the best deals and save more!</p>
            </div>
          </div>

          <Link to="/shop" className="alo-button">
            View All →
          </Link>
        </section>

        <section className="deals-grid">
          {deals.length > 0 ? (
            deals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                buttonLabel="SHOP NOW →"
              />
            ))
          ) : (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 50 }}>
              <h2>No active deals right now</h2>
              <p>Explore our complete collection instead.</p>
              <Link to="/shop" className="alo-button">
                Explore Products
              </Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
