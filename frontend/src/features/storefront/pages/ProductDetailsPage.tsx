
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  ShoppingCart,
  Star,
  Minus,
  Plus,
  Check,
  Truck,
  ShieldCheck,
  RotateCcw,
  PackageCheck,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import ProductCard from "../../../components/ProductCard";
import { useShop } from "../../../store/ShopContext";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const {
    catalogProducts: products,
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isWishlisted,
  } = useShop();
  const product = products.find(
    (item) => String(item.id) === String(id) || item.backendId === id
  );

  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  if (!product) {
    return (
      <div className="products-page">
        <Navbar />
        <main className="product-not-found">
          <h1>Product not found</h1>
          <p>The product you're looking for may no longer be available.</p>
          <Link to="/products">Explore all products</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const saved = isWishlisted(product.id);
  const outOfStock = product.stock === 0;

  const relatedProducts = products
    .filter(
      (item) =>
        item.category === product.category &&
        item.id !== product.id
    )
    .slice(0, 4);

  const discount = product.oldPrice
    ? Math.round(
        ((product.oldPrice - product.price) / product.oldPrice) * 100
      )
    : 0;

  const handleAddToCart = () => {
    if (outOfStock) return;

    for (let i = 0; i < quantity; i += 1) {
      addToCart(product);
    }

    setMessage(
      `${quantity} item${quantity > 1 ? "s" : ""} added to your cart.`
    );
  };

  const handleWishlist = () => {
    if (saved) {
      removeFromWishlist(product.id);
      setMessage("Removed from your wishlist.");
    } else {
      addToWishlist(product);
      setMessage("Added to your wishlist.");
    }
  };

  return (
    <div className="products-page">
      <Navbar />

      <main className="product-details-container">

        {/* Breadcrumb */}
        <div className="product-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Products</Link>
          <span>/</span>
          <span>{product.name}</span>
        </div>

        <Link to="/products" className="back-to-products">
          <ArrowLeft size={17} />
          Back to Products
        </Link>

        {/* Main Product Section */}
        <section className="product-details">

          {/* Product Image */}
          <div className="product-details-image">
            {product.isNew && (
              <span className="detail-new-badge">NEW ARRIVAL</span>
            )}

            <img src={product.image} alt={product.name} />
          </div>

          {/* Product Information */}
          <div className="product-details-info">

            <span className="detail-category">
              {product.category}
            </span>

            <h1>{product.name}</h1>

            <div className="detail-rating">
              <span className="detail-stars">
                <Star size={17} fill="currentColor" />
              </span>

              <strong>{product.rating}</strong>
              <span>Customer rating</span>
            </div>

            <div className="detail-price">
              <strong>
                ₹{product.price.toLocaleString("en-IN")}
              </strong>

              {product.oldPrice && (
                <del>
                  ₹{product.oldPrice.toLocaleString("en-IN")}
                </del>
              )}

              {discount > 0 && (
                <span className="detail-discount">
                  {discount}% OFF
                </span>
              )}
            </div>

            <p className="detail-description">
              {product.description}
            </p>

            <div
              className={`detail-stock ${
                outOfStock ? "out-of-stock" : ""
              }`}
            >
              <span className="stock-dot" />

              {outOfStock
                ? "Currently out of stock"
                : product.stock !== undefined
                ? `${product.stock} units available`
                : "Available"}
            </div>

            <div className="detail-divider" />

            {/* Quantity */}
            {!outOfStock && (
              <div className="detail-quantity-row">
                <span>Quantity</span>

                <div className="detail-quantity-control">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        Math.max(1, current - 1)
                      )
                    }
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>

                  <strong>{quantity}</strong>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        product.stock !== undefined
                          ? Math.min(product.stock, current + 1)
                          : current + 1
                      )
                    }
                    disabled={
                      product.stock !== undefined &&
                      quantity >= product.stock
                    }
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="detail-action-buttons">
              <button
                type="button"
                className="detail-add-cart"
                onClick={handleAddToCart}
                disabled={outOfStock}
              >
                <ShoppingCart size={19} />
                {outOfStock ? "Out of Stock" : "Add to Cart"}
              </button>

              <button
                type="button"
                className={`detail-wishlist-button ${
                  saved ? "active" : ""
                }`}
                onClick={handleWishlist}
                aria-label={
                  saved
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
              >
                <Heart
                  size={20}
                  fill={saved ? "currentColor" : "none"}
                />
              </button>
            </div>

            {message && (
              <p className="detail-feedback" role="status">
                <Check size={16} />
                {message}
              </p>
            )}

            {/* Shopping Benefits */}
            <div className="detail-benefits">
              <div>
                <Truck size={21} />
                <span>
                  <strong>Delivery information</strong>
                  <small>Available at checkout</small>
                </span>
              </div>

              <div>
                <ShieldCheck size={21} />
                <span>
                  <strong>Secure shopping</strong>
                  <small>Safe shopping experience</small>
                </span>
              </div>

              <div>
                <RotateCcw size={21} />
                <span>
                  <strong>Customer support</strong>
                  <small>We're here to help</small>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Additional Product Information */}
        <section className="product-information-strip">
          <div>
            <PackageCheck size={23} />
            <span>
              <strong>Quality products</strong>
              <small>Explore our product collection</small>
            </span>
          </div>

          <div>
            <Truck size={23} />
            <span>
              <strong>Delivery details</strong>
              <small>Check delivery at checkout</small>
            </span>
          </div>

          <div>
            <ShieldCheck size={23} />
            <span>
              <strong>Secure experience</strong>
              <small>Shop with confidence</small>
            </span>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="related-products-section">
            <div className="related-products-heading">
              <div>
                <span className="section-eyebrow">
                  YOU MAY ALSO LIKE
                </span>

                <h2>Related Products</h2>

                <p>Discover more products from this category.</p>
              </div>

              <Link
                to={`/products?category=${encodeURIComponent(
                  product.category
                )}`}
              >
                View all
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="related-products-grid">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
