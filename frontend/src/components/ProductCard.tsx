
import { Link } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import type { Product } from "../types";
import { useShop } from "../store/ShopContext";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const {
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isWishlisted,
  } = useShop();

  const saved = isWishlisted(product.id);

  const handleWishlist = () => {
    if (saved) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <article className="product-card">
      <div className="product-card-image">
        <Link
          to={`/products/${product.id}`}
          className="product-image-link"
        >
          <img src={product.image} alt={product.name} />
        </Link>

        {product.isNew && (
          <span className="product-new-badge">NEW</span>
        )}

        <button
          type="button"
          className={`wishlist-heart ${saved ? "active" : ""}`}
          onClick={handleWishlist}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          title={saved ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            size={21}
            strokeWidth={2}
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
          <span>★</span> {product.rating}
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
        </div>

        <button
          type="button"
          className="add-to-cart-button"
          onClick={() => addToCart(product)}
          disabled={product.stock === 0}
        >
          <ShoppingCart size={16} />
          {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
