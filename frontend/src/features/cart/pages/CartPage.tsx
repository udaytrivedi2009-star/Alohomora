
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import { useShop } from "../../../store/ShopContext";

export default function CartPage() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    cartTotal,
  } = useShop();

  const navigate = useNavigate();

  const shipping = cartTotal >= 999 || cartTotal === 0 ? 0 : 49;
  const total = cartTotal + shipping;

  return (
    <div className="cart-page">
      <Navbar />

      <main className="cart-container">
        <div className="cart-heading">
          <span className="section-eyebrow">YOUR SHOPPING</span>
          <h1>Shopping Cart</h1>
          <p>Review your items before proceeding to checkout.</p>
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={55} strokeWidth={1.4} />
            <h2>Your cart is empty</h2>
            <p>You haven't added any products to your cart yet.</p>
            <Link to="/products" className="continue-shopping-btn">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="cart-items-section">
              <div className="cart-items-heading">
                <h2>Your Items</h2>
                <span>{cart.length} different products</span>
              </div>

              {cart.map((item) => (
                <article className="cart-item" key={item.product.id}>
                  <Link
                    to={`/products/${item.product.id}`}
                    className="cart-item-image"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                    />
                  </Link>

                  <div className="cart-item-details">
                    <span>{item.product.category}</span>
                    <Link
                      to={`/products/${item.product.id}`}
                      className="cart-item-name"
                    >
                      {item.product.name}
                    </Link>

                    <strong>
                      ₹{item.product.price.toLocaleString("en-IN")}
                    </strong>

                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity - 1
                            )
                          }
                          disabled={item.quantity <= 1}
                        >
                          <Minus size={15} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity + 1
                            )
                          }
                          disabled={
                            item.product.stock !== undefined &&
                            item.quantity >= item.product.stock
                          }
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <button
                        className="remove-cart-item"
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-total">
                    ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                  </div>
                </article>
              ))}

              <Link to="/products" className="back-to-shopping">
                ← Continue Shopping
              </Link>
            </section>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <span>
                  {shipping === 0
                    ? "Free"
                    : `₹${shipping.toLocaleString("en-IN")}`}
                </span>
              </div>

              {shipping > 0 && (
                <p className="shipping-note">
                  Add products worth ₹
                  {(999 - cartTotal).toLocaleString("en-IN")} more for free
                  shipping.
                </p>
              )}

              <div className="summary-total">
                <strong>Total</strong>
                <strong>₹{total.toLocaleString("en-IN")}</strong>
              </div>

              <button
                className="checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout <ArrowRight size={18} />
              </button>

              <p className="cart-summary-note">
                Shipping and final charges will be confirmed at checkout.
              </p>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
