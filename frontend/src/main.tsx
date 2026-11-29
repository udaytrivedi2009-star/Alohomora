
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

// IMPORTANT: Load the new Alohomora design stylesheet
// after the existing styles so its rules can override them.
import "./styles/storefront.css";

import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
