
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Circle,
  Truck,
  ShoppingBag,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import { useShop } from "../../../store/ShopContext";

const orderStages = [
  "Placed",
  "Processing",
  "Shipped",
  "Delivered",
] as const;

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { orders } = useShop();

  const order = orders.find(
    (item) => item.id === id
  );

  if (!order) {
    return (
      <div className="orders-page">
        <Navbar />

        <main className="order-not-found">
          <Package size={48} />
          <h1>Order not found</h1>
          <p>
            This order may not exist in your current browser's
            demonstration data.
          </p>

          <Link to="/orders" className="orders-shop-button">
            <ArrowLeft size={17} /> Back to My Orders
          </Link>
        </main>

        <Footer />
      </div>
    );
  }

  const currentStage = orderStages.indexOf(
    order.status as (typeof orderStages)[number]
  );

  const isCancelled = order.status === "Cancelled";

  return (
    <div className="orders-page">
      <Navbar />

      <main className="order-details-container">
        <Link to="/orders" className="back-orders-link">
          <ArrowLeft size={17} /> Back to My Orders
        </Link>

        <div className="order-details-heading">
          <div>
            <span className="orders-eyebrow">ORDER INFORMATION</span>
            <h1>Order Details</h1>
            <p>Order ID: <strong>{order.id}</strong></p>
          </div>

          <span
            className={`order-status status-${order.status.toLowerCase()}`}
          >
            {order.status}
          </span>
        </div>

        <section className="order-information-grid">
          <article className="order-information-card">
            <CalendarDays size={21} />
            <div>
              <span>Order Date</span>
              <strong>{order.date}</strong>
            </div>
          </article>

          <article className="order-information-card">
            <ShoppingBag size={21} />
            <div>
              <span>Total Items</span>
              <strong>
                {order.items.reduce(
                  (total, item) => total + item.quantity,
                  0
                )}
              </strong>
            </div>
          </article>

          <article className="order-information-card">
            <Package size={21} />
            <div>
              <span>Order Total</span>
              <strong>
                ₹{order.total.toLocaleString("en-IN")}
              </strong>
            </div>
          </article>
        </section>

        <section className="order-details-layout">
          <div className="order-details-main">
            <article className="order-details-card">
              <div className="order-section-heading">
                <h2>Order Status</h2>
              </div>

              {isCancelled ? (
                <div className="order-cancelled-message">
                  <Package size={24} />
                  <div>
                    <strong>Order Cancelled</strong>
                    <p>
                      This order is marked as cancelled in the
                      available order information.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="order-timeline">
                  {orderStages.map((stage, index) => {
                    const completed = currentStage >= index;

                    return (
                      <div
                        className={`timeline-step ${
                          completed ? "completed" : ""
                        }`}
                        key={stage}
                      >
                        <div className="timeline-marker">
                          {completed ? (
                            <CheckCircle2 size={23} />
                          ) : (
                            <Circle size={23} />
                          )}
                        </div>

                        <div className="timeline-content">
                          <strong>{stage}</strong>
                          <span>
                            {index === 0
                              ? "Your order has been placed."
                              : index === 1
                              ? "Your order is being prepared."
                              : index === 2
                              ? "Your order has been marked as shipped."
                              : "Your order has been marked as delivered."}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="order-demo-disclaimer">
                This timeline reflects the current order status
                recorded in the frontend demo. It is not live shipment tracking.
              </p>
            </article>

            <article className="order-details-card">
              <div className="order-section-heading">
                <h2>Items in Your Order</h2>
                <span>{order.items.length} products</span>
              </div>

              <div className="order-items-list">
                {order.items.map((item) => (
                  <div
                    className="order-detail-item"
                    key={item.product.id}
                  >
                    <Link to={`/products/${item.product.id}`}>
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                      />
                    </Link>

                    <div className="order-item-info">
                      <span>{item.product.category}</span>

                      <Link to={`/products/${item.product.id}`}>
                        <strong>{item.product.name}</strong>
                      </Link>

                      <p>Quantity: {item.quantity}</p>
                    </div>

                    <strong className="order-item-price">
                      ₹{(
                        item.product.price * item.quantity
                      ).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <aside className="order-details-sidebar">
            <article className="order-details-card">
              <div className="order-section-heading">
                <MapPin size={19} />
                <h2>Delivery Address</h2>
              </div>

              <p className="order-delivery-address">
                {order.address}
              </p>
            </article>

            <article className="order-details-card">
              <div className="order-section-heading">
                <Truck size={20} />
                <h2>Order Summary</h2>
              </div>

              <div className="order-summary-line">
                <span>Products</span>
                <strong>
                  ₹{order.total.toLocaleString("en-IN")}
                </strong>
              </div>

              <div className="order-summary-line order-summary-total">
                <span>Total Amount</span>
                <strong>
                  ₹{order.total.toLocaleString("en-IN")}
                </strong>
              </div>

              <p className="order-summary-note">
                This is the total stored when the demo order was placed.
              </p>
            </article>
          </aside>
        </section>
      </main>

      <Footer />
    </div>
  );
}
