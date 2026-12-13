
import { Link } from "react-router-dom";
import { Heart, Star } from "lucide-react";
import type { Product } from "../types";
import { useShop } from "../store/ShopContext";

interface ProductCardProps {
  product: Product;
  showWishlist?: boolean;
  buttonLabel?: string;
}

export default function ProductCard({
  product,
  buttonLabel = "ADD TO CART",
}: ProductCardProps) {
  const {
    cart,
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isWishlisted,
  } = useShop();

  const saved = isWishlisted(product.id);

  const isAdded = cart.some(
    (item) => item.product.id === product.id
  );

  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100
        )
      : 0;

  function toggleWishlist() {
    if (saved) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  }

  return (
    <article className="product-card">
      <div className="product-card-image">
        <Link
          to={`/products/${product.id}`}
          className="product-image-link"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
          />
        </Link>

        {product.isNew && (
          <span className="product-new-badge">NEW</span>
        )}

        {discount > 0 && (
          <span className="product-discount-badge">
            -{discount}%
          </span>
        )}

        <button
          type="button"
          className={`wishlist-heart ${saved ? "active" : ""}`}
          onClick={toggleWishlist}
          aria-label={
            saved ? "Remove from wishlist" : "Add to wishlist"
          }
          title={saved ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            size={19}
            fill={saved ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="product-card-content">
        <span className="product-card-category">
          {product.category}
        </span>

        <Link
          to={`/products/${product.id}`}
          className="product-card-title"
        >
          {product.name}
        </Link>

        <div className="product-card-rating">
          <Star size={15} fill="currentColor" />
          <span>{product.rating.toFixed(1)}</span>
        </div>

        <div className="product-card-price">
          <strong>
            ₹{product.price.toLocaleString("en-IN")}
          </strong>

          {product.oldPrice && (
            <del>
              ₹{product.oldPrice.toLocaleString("en-IN")}
            </del>
          )}

          {discount > 0 && (
            <span className="discount">-{discount}%</span>
          )}
        </div>

        <button
          type="button"
          className={`alo-button add-to-cart-button ${
            isAdded ? "is-added" : ""
          }`}
          onClick={() => addToCart(product)}
          disabled={product.stock === 0 || isAdded}
          aria-live="polite"
        >
          {product.stock === 0
            ? "OUT OF STOCK"
            : isAdded
              ? "ADDED TO CART ✓"
              : buttonLabel}
        </button>
      </div>
    </article>
  );
}
