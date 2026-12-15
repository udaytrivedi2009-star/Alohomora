# Alohomora — Unified Admin & Vendor Frontend Portal

A standalone frontend web application for **Alohomora** combining Login, Signup, Password Reset, Google & Facebook OAuth flows, the **Admin Control Center**, and the **Vendor Studio**—powered by HTML5, CSS3, and Vanilla JavaScript + `localStorage`.

## Key Files
- `index.html` — Unified Login page with the transparent animated shopping bag mascot, dynamic role-based speech bubble, Admin/Vendor role switcher, and Google/Facebook OAuth.
- `signup.html`, `forgot-password.html`, `reset-password.html` — Registration and password recovery flow.
- `admin-dashboard.html` — Admin Control Center (`Dashboard`, `Vendors`, `Products`, `Orders`, `Customers`, `Reports` with interactive SVG charts & CSV export, `Settings`).
- `vendor-dashboard.html` — Vendor Studio (`Dashboard`, `My Store`, `Products`, `Orders`, `Inventory`, `Analytics` with sales/order graphs, `Payouts`, centered `Profile` & `Support`).
- `css/portal-theme.css` — Shared unified stylesheet used by both Admin and Vendor portals.
- `css/auth.css` — Authentication pages stylesheet.
- `js/oauth-config.js` — Configuration file for Google Client ID and Facebook App ID.
- `OAUTH_SETUP_GUIDE.md` — Step-by-step instructions to enable live Google & Facebook OAuth.

## How to Run in VS Code
1. Open the `Project1_intership` folder in VS Code.
2. Right-click `frontend/alohomora_frontend/index.html` and choose **Open with Live Server**.
3. Sign in with:
   - **Admin:** `admin@alohomora.shop` / `password123`
   - **Vendor:** `vendor@alohomora.shop` / `password123`
