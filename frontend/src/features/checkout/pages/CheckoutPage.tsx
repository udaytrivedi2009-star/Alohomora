
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  MapPin,
  CreditCard,
  ShoppingBag,
  LockKeyhole,
  PackageCheck,
  Plus,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import { useShop } from "../../../store/ShopContext";

type PaymentMethod = "cod" | "online";

interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
}

interface CustomerAddress {
  id: number;
  label: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

const readSavedProfile = (): CustomerProfile => {
  try {
    const saved = localStorage.getItem("customer-profile");

    return saved
      ? JSON.parse(saved)
      : { name: "", email: "", phone: "" };
  } catch {
    return { name: "", email: "", phone: "" };
  }
};

const readSavedAddresses = (): CustomerAddress[] => {
  try {
    const saved = localStorage.getItem("customer-addresses");
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function CheckoutPage() {
  const { cart, cartTotal, placeOrder } = useShop();

  const [savedAddresses] = useState<CustomerAddress[]>(
    readSavedAddresses
  );

  const [name, setName] = useState(() => {
    const profile = readSavedProfile();
    return profile.name || savedAddressesInitialName();
  });

  const [phone, setPhone] = useState(() => {
    const profile = readSavedProfile();
    return profile.phone || "";
  });

  const [email, setEmail] = useState(() => {
    const profile = readSavedProfile();
    return profile.email || "";
  });

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  const [error, setError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [useNewAddress, setUseNewAddress] = useState(
    savedAddresses.length === 0
  );

  function savedAddressesInitialName() {
    const addresses = readSavedAddresses();
    return addresses[0]?.fullName || "";
  }

  const shipping = cartTotal >= 999 ? 0 : 49;
  const total = cartTotal + shipping;

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const selectSavedAddress = (id: string) => {
    setSelectedAddressId(id);
    setError("");

    const selected = savedAddresses.find(
      (item) => String(item.id) === id
    );

    if (!selected) return;

    setName(selected.fullName);
    setPhone(selected.phone);
    setAddress(selected.address);
    setCity(selected.city);
    setState(selected.state);
    setPincode(selected.pincode);
  };

  const handleNewAddress = () => {
    setUseNewAddress(true);
    setSelectedAddressId("");
    setAddress("");
    setCity("");
    setState("");
    setPincode("");
    setError("");
  };

  const handlePlaceOrder = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (address.trim().length < 8) {
      setError("Please enter a complete delivery address.");
      return;
    }

    if (!city.trim() || !state.trim()) {
      setError("Please enter your city and state.");
      return;
    }

    if (!/^\d{6}$/.test(pincode)) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (paymentMethod === "online") {
      setError(
        "Online payment is not connected yet. Please choose Cash on Delivery."
      );
      return;
    }

    const deliveryAddress =
      `${name.trim()}, ${phone}, ${address.trim()}, ${city.trim()}, ${state.trim()} - ${pincode}`;

    // Demo only: order is stored through the existing ShopContext.
    // No backend order API or real payment is processed.
    placeOrder(deliveryAddress);

    // Save the latest customer contact details locally.
    localStorage.setItem(
      "customer-profile",
      JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        phone,
      })
    );

    // Save a newly entered delivery address for future checkout.
    if (
      useNewAddress &&
      !savedAddresses.some(
        (item) =>
          item.address.trim().toLowerCase() ===
            address.trim().toLowerCase() &&
          item.city.trim().toLowerCase() ===
            city.trim().toLowerCase() &&
          item.pincode === pincode
      )
    ) {
      const updatedAddresses = [
        ...savedAddresses,
        {
          id: Date.now(),
          label: "Home",
          fullName: name.trim(),
          phone,
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode,
        },
      ];

      localStorage.setItem(
        "customer-addresses",
        JSON.stringify(updatedAddresses)
      );
    }

    setOrderPlaced(true);
  };

  if (orderPlaced) {
    return (
      <div className="checkout-page">
        <Navbar />

        <main className="order-success">
          <CheckCircle2 size={72} strokeWidth={1.5} />

          <span className="section-eyebrow">ORDER CONFIRMED</span>
          <h1>Order placed successfully!</h1>

          <p>
            Thank you for shopping with us. Your demo order has been saved.
            You can view its details in your order history.
          </p>

          <div className="success-actions">
            <Link to="/orders" className="checkout-primary-btn">
              <PackageCheck size={17} />
              View My Orders
            </Link>

            <Link to="/products" className="checkout-secondary-btn">
              Continue Shopping
            </Link>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <Navbar />

        <main className="checkout-empty">
          <ShoppingBag size={58} strokeWidth={1.4} />
          <h2>Your cart is empty</h2>
          <p>
            There are no items to checkout. Explore our collection and add
            something you like.
          </p>

          <Link to="/products" className="checkout-primary-btn">
            Browse Products
          </Link>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <Navbar />

      <main className="checkout-container">
        <div className="checkout-heading">
          <span className="section-eyebrow">ALMOST THERE</span>
          <h1>Checkout</h1>
          <p>Confirm your details and review your order before placing it.</p>
        </div>

        <div className="checkout-progress">
          <div className="checkout-progress-step active">
            <span>1</span>
            Delivery
          </div>

          <div className="checkout-progress-line" />

          <div className="checkout-progress-step active">
            <span>2</span>
            Payment
          </div>

          <div className="checkout-progress-line" />

          <div className="checkout-progress-step">
            <span>3</span>
            Confirmation
          </div>
        </div>

        <form onSubmit={handlePlaceOrder}>
          <div className="checkout-layout">
            <div className="checkout-form-column">
              <section className="checkout-card">
                <div className="checkout-card-heading">
                  <span><MapPin size={20} /></span>
                  <h2>Delivery Information</h2>
                </div>

                <p className="checkout-card-subtitle">
                  Your saved customer information is filled in automatically.
                </p>

                <div className="checkout-fields">
                  <label>
                    Full Name *
                    <input
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                    />
                  </label>

                  <div className="checkout-two-columns">
                    <label>
                      Mobile Number *
                      <input
                        type="tel"
                        value={phone}
                        onChange={(event) =>
                          setPhone(
                            event.target.value.replace(/\D/g, "").slice(0, 10)
                          )
                        }
                        placeholder="10-digit mobile number"
                        autoComplete="tel"
                        inputMode="numeric"
                        required
                      />
                    </label>

                    <label>
                      Email Address
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="example@email.com"
                        autoComplete="email"
                      />
                    </label>
                  </div>

                  {savedAddresses.length > 0 && (
                    <div className="saved-checkout-addresses">
                      <label>
                        Choose a Saved Address
                        <select
                          value={selectedAddressId}
                          onChange={(event) => {
                            setUseNewAddress(false);
                            selectSavedAddress(event.target.value);
                          }}
                        >
                          <option value="">Select a saved address</option>

                          {savedAddresses.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.label} - {item.city}, {item.state}
                            </option>
                          ))}
                        </select>
                      </label>

                      <button
                        type="button"
                        className="checkout-new-address-btn"
                        onClick={handleNewAddress}
                      >
                        <Plus size={15} />
                        Enter a New Address
                      </button>
                    </div>
                  )}

                  {useNewAddress && (
                    <>
                      <label>
                        House No. / Street Address *
                        <textarea
                          value={address}
                          onChange={(event) => setAddress(event.target.value)}
                          placeholder="House number, building, street, area"
                          rows={3}
                          autoComplete="street-address"
                          required
                        />
                      </label>

                      <div className="checkout-two-columns">
                        <label>
                          City *
                          <input
                            type="text"
                            value={city}
                            onChange={(event) => setCity(event.target.value)}
                            placeholder="Enter city"
                            autoComplete="address-level2"
                            required
                          />
                        </label>

                        <label>
                          State *
                          <input
                            type="text"
                            value={state}
                            onChange={(event) => setState(event.target.value)}
                            placeholder="Enter state"
                            autoComplete="address-level1"
                            required
                          />
                        </label>
                      </div>

                      <label>
                        PIN Code *
                        <input
                          type="text"
                          value={pincode}
                          onChange={(event) =>
                            setPincode(
                              event.target.value.replace(/\D/g, "").slice(0, 6)
                            )
                          }
                          placeholder="6-digit PIN code"
                          inputMode="numeric"
                          autoComplete="postal-code"
                          required
                        />
                      </label>
                    </>
                  )}

                  {!useNewAddress && selectedAddressId && (
                    <div className="selected-address-preview">
                      <strong>Selected delivery address</strong>
                      <p>{address}</p>
                      <p>{city}, {state} - {pincode}</p>
                      <button
                        type="button"
                        className="checkout-new-address-btn"
                        onClick={handleNewAddress}
                      >
                        Use a different address
                      </button>
                    </div>
                  )}
                </div>
              </section>

              <section className="checkout-card">
                <div className="checkout-card-heading">
                  <span><CreditCard size={20} /></span>
                  <h2>Payment Method</h2>
                </div>

                <p className="checkout-card-subtitle">
                  Select how you would like to pay for your order.
                </p>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                  />

                  <span>
                    <strong>Cash on Delivery</strong>
                    <small>Pay in cash when your order is delivered.</small>
                  </span>
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                  />

                  <span>
                    <strong>Online Payment</strong>
                    <small>Gateway integration pending.</small>
                  </span>
                </label>
              </section>
            </div>

            <aside className="checkout-order-summary">
              <div className="checkout-summary-title">
                <h2>Order Summary</h2>
                <span>{totalItems} items</span>
              </div>

              <div className="checkout-summary-items">
                {cart.map((item) => (
                  <div
                    className="checkout-summary-item"
                    key={item.product.id}
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                    />

                    <div>
                      <strong>{item.product.name}</strong>
                      <small>Quantity: {item.quantity}</small>
                    </div>

                    <span>
                      ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="checkout-summary-row">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="checkout-summary-row">
                <span>Shipping</span>
                <span>
                  {shipping === 0
                    ? "Free"
                    : `₹${shipping.toLocaleString("en-IN")}`}
                </span>
              </div>

              <div className="checkout-summary-total">
                <strong>Total Amount</strong>
                <strong>₹{total.toLocaleString("en-IN")}</strong>
              </div>

              {error && (
                <p className="checkout-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="place-order-btn">
                Place Order
                <span>→</span>
              </button>

              <div className="checkout-secure-note">
                <LockKeyhole size={13} />
                Secure checkout experience
              </div>

              <p className="checkout-disclaimer">
                Demo checkout. No real payment will be collected. Order
                information is currently stored locally in this browser.
              </p>
            </aside>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
