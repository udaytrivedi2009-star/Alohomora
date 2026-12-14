# Alohomora — Multi-Vendor E-Commerce Platform (MERN Stack)

A full-stack **Multi-Vendor E-Commerce Marketplace** built with **MongoDB, Express.js, React.js, TypeScript, Node.js, JWT, bcrypt, and Firebase Authentication**.

---

## Key Features

* **Customer Storefront (Alohomora):** Animated splash screen, hero carousel, categories, deals countdown, trending carousel, search & advanced filtering, product details, wishlist, shopping cart, order history, and checkout (with automatic fallback to local catalog data when offline).
* **Authentication & Role-Based Access Control (RBAC):**
  * Email/password registration & login (`JWT` + `bcryptjs`) for `admin`, `vendor`, and `customer`.
  * **Google & Facebook Social Login** via Firebase Client SDK → `POST /api/auth/firebase` (verified with `firebase-admin` and synced to MongoDB).
* **Vendor & Admin Backend APIs:** Vendor store profiles, approval/suspension workflows, vendor-scoped product CRUD, per-vendor order splitting & fulfillment status tracking, mock payments (`card`, `upi`, `cod`), and verified-purchase product reviews.
* **API Documentation:** Interactive **Swagger UI** at `/api-docs`, OpenAPI JSON at `/api-docs.json`, and Postman collection at [`docs/postman_collection.json`](docs/postman_collection.json).

---

## Project Structure

```text
├── backend/                   # Express + TypeScript REST API (Clean Architecture)
│   ├── src/
│   │   ├── application/       # Services (Auth, Product, Cart, Wishlist, Order, Payment, Review, Vendor, Admin)
│   │   ├── config/            # env, MongoDB connection, Firebase Admin SDK
│   │   ├── docs/              # OpenAPI 3.0 specification (/api-docs)
│   │   ├── domain/            # Pure TypeScript entities & repository contracts
│   │   ├── infrastructure/    # Mongoose models & MongoDB repositories
│   │   ├── interfaces/http/   # Express routes, JWT/RBAC middleware, Zod validators
│   │   ├── seed/              # Database seeder (npm run seed)
│   │   ├── app.ts             # Express app factory
│   │   └── server.ts          # Server entrypoint
│   └── tests/                 # Unit + Supertest API integration tests (36 tests)
├── frontend/                  # Alohomora React + Vite + TypeScript Customer Storefront
│   ├── public/                # Static assets, logo, mascot & Netlify _redirects
│   └── src/
│       ├── api/               # Axios client, authApi & storeApi (backend integration + fallback)
│       ├── components/        # Navbar, Footer, ProductCard, Mascot, SplashScreen
│       ├── data/              # Fallback storefront catalog, deals & testimonials
│       ├── features/          # Auth, Storefront, Cart, Checkout, Orders, Wishlist, Profile, Support
│       ├── routes/            # React Router route definitions
│       └── store/             # AuthContext (JWT + Firebase) & ShopContext (Catalog, Cart, Orders, Wishlist)
├── Database/                  # Standalone Database & Models package + tests (30 tests)
├── UI-UX-Design/              # Final UI/UX screens & wireframes (Admin, Customer, Vendor)
├── docs/                      # Architecture diagrams & Postman collection
├── netlify.toml               # Netlify build & SPA redirect configuration
├── render.yaml                # Render deployment configuration for backend
└── package.json               # Root convenience scripts
```

---

## Setup & Running Locally

### Prerequisites
* **Node.js** v18+
* **MongoDB** running locally on `mongodb://127.0.0.1:27017` *(optional for frontend-only UI preview — Alohomora works standalone using fallback storefront data even without MongoDB)*

### Quick Start (Frontend Only)
```bash
cd frontend
npm install
npm run dev                    # Starts Alohomora at http://localhost:5173
```
*(You can also run `npm run dev` directly from the repository root after `cd frontend && npm install`.)*

### Full-Stack Setup (Backend + Database + Frontend)

#### 1. Backend
```bash
cd backend
cp .env.example .env           # Set MONGO_URI, JWT_SECRET, and optional FIREBASE_* keys
npm install
npm run seed                   # Seeds 9 users, 6 categories, 20 products, 5 orders & 4 reviews
npm run dev                    # Starts API on http://localhost:5000 (Swagger at /api-docs)
```

#### 2. Frontend
```bash
cd frontend
cp .env.example .env           # Optional: defaults to /api proxy -> http://localhost:5000
npm install
npm run dev                    # Starts Vite app on http://localhost:5173
```

---

## Seeded Demo Credentials
All seeded accounts use password **`Password@123`**:

| Role | Email | Notes |
|---|---|---|
| **Admin** | `admin@marketplace.com` | Full platform moderation |
| **Vendor (Approved)** | `techhub@marketplace.com` | Store: Tech Hub |
| **Vendor (Approved)** | `homestyle@marketplace.com` | Store: Home Style |
| **Vendor (Pending)** | `fashionista@marketplace.com` | Store: Fashionista |
| **Customer** | `asha@example.com` | Pre-seeded orders & reviews |

---

## Verification & Testing

* **Frontend Typecheck & Production Build:**
  ```bash
  cd frontend
  npm run typecheck
  npm run build
  ```
* **Backend Typecheck, Build & Tests (36 tests across 9 suites):**
  ```bash
  cd backend
  npm run typecheck
  npm run build
  npm test
  ```
* **Database Package Typecheck, Build & Tests (30 tests across 8 suites):**
  ```bash
  cd Database
  npm run typecheck
  npm run build
  npm test
  ```

---

## Deployment

* **Frontend (Netlify):** Configured via [`netlify.toml`](netlify.toml) and [`frontend/public/_redirects`](frontend/public/_redirects). Set `VITE_API_URL` in Netlify environment variables to point to your deployed backend, or drag-and-drop `frontend/dist` to Netlify Drop.
* **Backend (Render):** Configured via [`render.yaml`](render.yaml) (`rootDir: backend`, `healthCheckPath: /api/health`). Set `MONGO_URI`, `CORS_ORIGIN`, and `FIREBASE_*` variables in Render.

---

## Documentation & Design
* **Swagger UI:** `http://localhost:5000/api-docs`
* **Postman Collection:** [`docs/postman_collection.json`](docs/postman_collection.json)
* **Architecture & Diagrams:** [`docs/architecture.md`](docs/architecture.md)
* **Database Schema Reference:** [`backend/docs/database.md`](backend/docs/database.md)
* **UI/UX Design & Wireframes:** [`UI-UX-Design/README.md`](UI-UX-Design/README.md)
