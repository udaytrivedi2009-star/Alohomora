
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

import { useShop } from "../../../store/ShopContext";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, addToCart } = useShop();

  return (
    <>
      <Navbar />

      <main className="wishlist-page">
        <div className="wishlist-container">
          <div className="wishlist-heading">
            <div>
              <span className="wishlist-eyebrow">YOUR PERSONAL COLLECTION</span>
              <h1>My Wishlist <Heart size={27} /></h1>
              <p>All the things you love, saved in one place.</p>
            </div>

            <div className="wishlist-count-card">
              <Heart size={21} />
              <div>
                <strong>{wishlist.length}</strong>
                <span>Saved products</span>
              </div>
            </div>
          </div>

          {wishlist.length === 0 ? (
            <section className="wishlist-empty">
              <div className="wishlist-empty-icon">
                <ShoppingBag size={42} />
                <Heart size={19} />
              </div>

              <h2>Your wishlist is waiting for something special</h2>

              <p>
                Save products you love by tapping the heart icon.
                They'll appear here whenever you need them.
              </p>

              <Link to="/products" className="wishlist-shop-button">
                Explore Products <ArrowRight size={17} />
              </Link>
            </section>
          ) : (
            <>
              <div className="wishlist-toolbar">
                <div>
                  <h2>Your saved products</h2>
                  <p>
                    {wishlist.length} {wishlist.length === 1 ? "product" : "products"} saved
                  </p>
                </div>

                <Link to="/products" className="wishlist-continue-link">
                  Continue Shopping <ArrowRight size={16} />
                </Link>
              </div>

              <div className="wishlist-grid">
                {wishlist.map((product) => (
                  <article className="wishlist-card" key={product.id}>
                    <div className="wishlist-image-area">
                      <Link
                        to={`/products/${product.id}`}
                        className="wishlist-image-link"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                        />
                      </Link>

                      {product.isNew && (
                        <span className="wishlist-new-badge">NEW</span>
                      )}

                      <button
                        type="button"
                        className="wishlist-remove-button"
                        onClick={() => removeFromWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        title="Remove from wishlist"
                      >
                        <Heart size={19} fill="currentColor" />
                      </button>
                    </div>

                    <div className="wishlist-card-content">
                      <span className="wishlist-category">
                        {product.category}
                      </span>

                      <Link
                        to={`/products/${product.id}`}
                        className="wishlist-product-name"
                      >
                        {product.name}
                      </Link>

                      <div className="wishlist-rating">
                        <span>★</span>
                        {product.rating}
                      </div>

                      <div className="wishlist-price">
                        <strong>
                          ₹{product.price.toLocaleString("en-IN")}
                        </strong>

                        {product.oldPrice && (
                          <del>
                            ₹{product.oldPrice.toLocaleString("en-IN")}
                          </del>
                        )}
                      </div>

                      <button
                        type="button"
                        className="wishlist-cart-button"
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                      >
                        <ShoppingCart size={17} />
                        {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <div className="wishlist-note">
            <Heart size={15} />
            Your Wishes, Ready to be Fulfilled!
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
