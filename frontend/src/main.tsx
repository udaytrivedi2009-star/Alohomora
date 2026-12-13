
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./styles/support.css";
import "./styles/global.css";
import "./styles/customer-components.css";
import "./styles/home.css";
import "./styles/products.css";
import "./styles/cart.css";
import "./styles/checkout.css";
import "./styles/account.css";
import "./styles/wishlist.css";
import "./styles/orders.css";
import "./styles/alohomora-customer.css";
import "./styles/storefront.css";
import "./styles/hero-about-fixes.css";
import "./styles/site-updates.css";
import "./styles/animated-background.css";
import "./styles/review-carousel-fix.css";

/* Always keep this stylesheet last */
import "./styles/deals-reviews-fix.css";

import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
