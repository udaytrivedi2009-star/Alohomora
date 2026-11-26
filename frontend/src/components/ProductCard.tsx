
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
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
      <div className="product-image-wrap">
        <Link to={`/products/${product.id}`}>
          <img
            className="product-image"
            src={product.image}
            alt={product.name}
            loading="lazy"
          />
        </Link>

        {product.isNew && (
          <span className="product-badge">NEW</span>
        )}

        <button
          type="button"
          className={`favorite-button ${saved ? "is-favorite" : ""}`}
          onClick={toggleWishlist}
          aria-label={
            saved ? "Remove from wishlist" : "Add to wishlist"
          }
          title={saved ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            size={20}
            fill={saved ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="product-card-content">
        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        <div className="price-line">
          <strong>
            ₹{product.price.toLocaleString("en-IN")}
          </strong>

          {product.oldPrice && (
            <span className="old-price">
              ₹{product.oldPrice.toLocaleString("en-IN")}
            </span>
          )}

          {discount > 0 && (
            <span className="discount">-{discount}%</span>
          )}
        </div>

        <div className="product-card-actions">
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
      </div>
    </article>
  );
}
