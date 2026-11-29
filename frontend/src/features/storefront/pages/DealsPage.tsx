
import { Tag, Sparkles } from "lucide-react";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import PageBanner from "../../../components/PageBanner";
import { products } from "../../../data/products";

export default function DealsPage() {
  const deals = products.filter(
    (product) => product.oldPrice && product.oldPrice > product.price
  );

  return (
    <div className="storefront-page deals-page">
      <Navbar />

      <PageBanner
        eyebrow="SPECIAL OFFERS"
        title="Little Treats, Lovely Prices"
        description="Explore selected products at special prices. Find your favourites while these offers last."
        buttonText="Explore Deals"
        buttonLink="#deals"
      />

      <main className="store-container" id="deals">
        <section className="deals-heading-layout">
          <div className="store-promo-strip">
            <div className="store-promo-icon">
              <Tag size={25} />
            </div>

            <div>
              <h3>Good finds. Better prices.</h3>
              <p>Shop products with special price reductions.</p>
            </div>

            <Sparkles className="store-promo-sparkle" size={28} />
          </div>

          <div className="store-section-heading">
            <div>
              <span className="store-eyebrow">SPECIAL PICKS</span>
              <h2>Deals You'll Love</h2>
              <p>Enjoy more of what you love for less.</p>
            </div>

            <span className="store-result-count">
              {deals.length} offers
            </span>
          </div>
        </section>

        {deals.length > 0 ? (
          <div className="store-product-grid">
            {deals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="store-empty-state">
            <h3>No deals available right now</h3>
            <p>Check back soon for new special offers.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
