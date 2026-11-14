import { Routes, Route, Navigate } from "react-router-dom";

import CustomerProfilePage from "../features/profile/pages/CustomerProfilePage";

import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage";

import HomePage from "../features/storefront/pages/HomePage";
import ProductListingPage from "../features/storefront/pages/ProductListingPage";
import ProductDetailsPage from "../features/storefront/pages/ProductDetailsPage";

import CartPage from "../features/cart/pages/CartPage";
import CheckoutPage from "../features/checkout/pages/CheckoutPage";
import WishlistPage from "../features/wishlist/pages/WishlistPage";

import OrderHistoryPage from "../features/orders/pages/OrderHistoryPage";
import OrderDetailsPage from "../features/orders/pages/OrderDetailsPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductListingPage />} />
      <Route path="/products/:id" element={<ProductDetailsPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route path="/orders" element={<OrderHistoryPage />} />
      <Route path="/orders/:id" element={<OrderDetailsPage />} />
      <Route path="/profile" element={<CustomerProfilePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
