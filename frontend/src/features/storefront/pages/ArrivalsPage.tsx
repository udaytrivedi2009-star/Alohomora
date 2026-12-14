
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import PageBanner from "../../../components/PageBanner";
import { useShop } from "../../../store/ShopContext";

export default function ArrivalsPage() {
  const { catalogProducts: products } = useShop();
  const newProducts = products.filter((product) => product.isNew);

  return (
    <div className="storefront-page arrivals-page">
      <Navbar />

      <PageBanner
        eyebrow="JUST ARRIVED"
        title="Fresh Finds, Fresh Feelings"
        description="Meet the latest additions to our collection. Discover something new for your everyday life."
        buttonText="Shop New Arrivals"
        buttonLink="#new-arrivals"
      />

      <main className="store-container" id="new-arrivals">
        <div className="store-section-heading">
          <div>
            <span className="store-eyebrow">THE LATEST EDIT</span>
            <h2>New Arrivals</h2>
            <p>Fresh additions, selected with care.</p>
          </div>

          <span className="store-result-count">
            {newProducts.length} products
          </span>
        </div>

        {newProducts.length > 0 ? (
          <div className="store-product-grid">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="store-empty-state">
            <h3>New arrivals coming soon</h3>
            <p>We're working on bringing you something special.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
