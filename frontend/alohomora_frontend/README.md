# Alohomora — Unified Admin & Vendor Frontend Portal

A complete, standalone frontend web application for **Alohomora** combining Login/Signup/Password Reset, Google & Facebook OAuth flows, the **Admin Control Center**, and the **Vendor Store Portal**—with zero backend or database dependencies (powered by HTML5, CSS3, and Vanilla JavaScript + `localStorage`).

## Folder Structure
- `index.html` — Unified Login page with the animated Alohomora shopping mascot GIF, brand logo, Admin/Vendor role switcher, One-Click Demo Login, and interactive Google/Facebook OAuth modals.
- `signup.html` — Account registration for Admin or Vendor roles + social sign-up.
- `forgot-password.html` & `reset-password.html` — Complete client-side password recovery flow.
- `admin-dashboard.html` — Full Admin Panel (`Overview`, `Vendors`, `Products`, `Orders`, `Customers`, `Reports` with CSV export, and `Settings`).
- `vendor-dashboard.html` — Full Vendor Portal (`Dashboard`, `My Store`, `Products`, `Orders`, `Inventory`, `Analytics`, `Payouts`, `Profile`, and `Support`).
- `css/auth.css`, `css/admin.css`, `css/alohomora_vendor_portal.css` — Responsive stylesheets with smooth reveal animations and transitions.
- `js/auth.js`, `js/admin.js`, `js/vendor.js` — Interactive client-side navigation, CRUD operations, filters, modals, and `localStorage` persistence.
- `assets/alohomora-logo.jpg` — Official Alohomora brand logo.
- `assets/mascot-animation.gif` — Animated Alohomora shopping bag mascot featured on the login screen.

## How to Run
Simply double-click `index.html` (or open with Live Server in VS Code).
- **Demo Admin:** `admin@alohomora.shop` / `password123` (or click **One-Click Demo Login**)
- **Demo Vendor:** `vendor@alohomora.shop` / `password123`
- **Google / Facebook OAuth:** Click either social button on the login or signup page to pick or enter an account and enter the portal immediately.
