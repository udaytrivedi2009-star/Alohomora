
import { Link } from "react-router-dom";
import {
  Package,
  ArrowRight,
  ShoppingBag,
  CalendarDays,
  ChevronRight,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import { useShop } from "../../../store/ShopContext";

export default function OrderHistoryPage() {
  const { orders } = useShop();

  return (
    <div className="orders-page">
      <Navbar />

      <main className="orders-container">
        <div className="orders-heading">
          <div>
            <span className="orders-eyebrow">YOUR ACCOUNT</span>
            <h1>My Orders</h1>
            <p>View and manage your shopping history.</p>
          </div>

          <div className="orders-summary">
            <Package size={22} />
            <div>
              <strong>{orders.length}</strong>
              <span>Total Orders</span>
            </div>
          </div>
        </div>

        {orders.length === 0 ? (
          <section className="orders-empty">
            <div className="orders-empty-icon">
              <ShoppingBag size={42} />
            </div>

            <h2>You haven't placed any orders yet</h2>
            <p>
              Once you place an order, you can track its status
              and view all its details here.
            </p>

            <Link to="/products" className="orders-shop-button">
              Start Shopping <ArrowRight size={17} />
            </Link>
          </section>
        ) : (
          <section className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="order-card-header">
                  <div>
                    <span className="order-label">ORDER ID</span>
                    <strong>{order.id}</strong>
                  </div>

                  <span
                    className={`order-status status-${order.status.toLowerCase()}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="order-card-meta">
                  <div>
                    <CalendarDays size={16} />
                    <span>{order.date}</span>
                  </div>

                  <div>
                    <Package size={16} />
                    <span>
                      {order.items.reduce(
                        (total, item) => total + item.quantity,
                        0
                      )}{" "}
                      items
                    </span>
                  </div>
                </div>

                <div className="order-card-products">
                  {order.items.slice(0, 3).map((item) => (
                    <div className="order-product-preview" key={item.product.id}>
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                      />

                      <div>
                        <strong>{item.product.name}</strong>
                        <span>Qty: {item.quantity}</span>
                      </div>
                    </div>
                  ))}

                  {order.items.length > 3 && (
                    <span className="order-more-items">
                      +{order.items.length - 3} more
                    </span>
                  )}
                </div>

                <div className="order-card-footer">
                  <div>
                    <span>Order Total</span>
                    <strong>
                      ₹{order.total.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <Link
                    to={`/orders/${encodeURIComponent(order.id)}`}
                    className="order-details-link"
                  >
                    View Details <ChevronRight size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}

        <p className="orders-demo-note">
          Order information is currently stored locally for frontend demonstration.
          It is not yet synchronized with your customer account.
        </p>
      </main>

      <Footer />
    </div>
  );
}
