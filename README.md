# Project 1: Multi-Vendor E-Commerce Website (MERN Stack)

A complete full-stack **Multi-Vendor E-Commerce Platform** built with **MongoDB, Express.js, React.js, Node.js, TypeScript, JWT, and bcrypt**, implementing all 4 weeks and 6 team modules from the Axlero Solutions MERN Stack Internship implementation plan.

## Key Features
- **Authentication & Role Management**: JWT + `bcryptjs` authentication with strict RBAC for `admin`, `vendor`, and `customer` roles.
- **Vendor Management**: Vendor registration with store profile, admin approval/suspension workflow, vendor dashboard analytics, and store settings.
- **Product & Category Management**: Vendor-scoped CRUD (vendors can only modify/delete their own products), inventory stock tracking, and admin category management.
- **Customer Shopping Experience**: Home showcase, keyword search, category & price range filtering, sorting, pagination, product detail page, shopping cart, and wishlist.
- **Multi-Vendor Checkout & Mock Payment Simulation**: One cart across multiple vendors, atomic stock decrement with rollback, simulated payment gateway (`card`, `upi`, `cod`, plus test success/failure simulation), and order cancellation with stock restoration.
- **Order Management & Tracking**: Visual order progress stepper, status history timeline, per-vendor item fulfillment isolation (`pending` -> `processing` -> `shipped` -> `delivered` / `cancelled`), and automatic overall order status aggregation.
- **Reviews & Ratings**: Verified-purchase detection, 1–5 star ratings, automatic `ratingAvg` and `ratingCount` recalculation on products.
- **API Documentation**: Interactive **Swagger UI** at `/api-docs`, OpenAPI JSON at `/api-docs.json`, and a ready-to-import **Postman Collection** at [`docs/postman_collection.json`](docs/postman_collection.json).

---

## Project Structure

```text
├── backend/                   # Express.js + TypeScript REST API & Clean Architecture DB layer
│   ├── src/
│   │   ├── application/       # Business services & typed AppErrors
│   │   ├── domain/            # Pure TypeScript entities & repository interfaces
│   │   ├── infrastructure/    # Mongoose models & Mongo repositories
│   │   ├── interfaces/http/   # Express routes, JWT/RBAC middleware, Zod validators
│   │   ├── docs/              # OpenAPI 3.0 specification
│   │   ├── seed/              # Idempotent database seeder
│   │   ├── app.ts             # Express app factory
│   │   └── server.ts          # HTTP server bootstrap
│   └── tests/                 # Unit + Supertest API integration tests
├── frontend/                  # React + Vite + TypeScript + Tailwind CSS UI
│   └── src/
│       ├── api/               # Typed REST API client
│       ├── context/           # Auth, Cart & Wishlist badge state
│       ├── components/        # Navbar, Footer, ProductCard, ProtectedRoute
│       └── pages/             # Customer Storefront, Vendor Panel, Admin Panel
├── Database/                  # Standalone Member 3 Database & Models module reference
├── docs/                      # Architecture diagrams & Postman collection
│   ├── architecture.md
│   └── postman_collection.json
└── package.json               # Root workspace convenience scripts
```

---

## Setup & Running Locally

### Prerequisites
- **Node.js** v18+ (tested on Node v25)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or configure `backend/.env` with your MongoDB Atlas `MONGO_URI`)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env           # Ensure MONGO_URI and JWT_SECRET are set
npm install
npm run seed                   # Populate users, vendors, categories, products, orders & reviews
npm run dev                    # Starts API on http://localhost:5000 (Swagger at /api-docs)
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev                    # Starts Vite app on http://localhost:5173 (proxies /api -> :5000)
```

---

## Seeded Demo Credentials
All seeded accounts share the password **`Password@123`**:

| Role | Email | Status / Notes |
|---|---|---|
| **Admin** | `admin@marketplace.com` | Full platform moderation |
| **Vendor (Approved)** | `techhub@marketplace.com` | Store: Tech Hub |
| **Vendor (Approved)** | `homestyle@marketplace.com` | Store: Home Style |
| **Vendor (Pending)** | `fashionista@marketplace.com` | Store: Fashionista (awaiting approval) |
| **Customer** | `asha@example.com` | Pre-seeded orders & reviews |

---

## Verification & Testing

- **Backend Typecheck & Test Suite** (32 unit + Supertest API integration tests):
  ```bash
  cd backend
  npm run typecheck
  npm test
  ```
- **Frontend Typecheck & Production Build**:
  ```bash
  cd frontend
  npm run typecheck
  npm run build
  ```

---

## Documentation
- **Swagger UI**: `http://localhost:5000/api-docs`
- **Postman Collection**: [`docs/postman_collection.json`](docs/postman_collection.json)
- **Architecture & Diagrams**: [`docs/architecture.md`](docs/architecture.md)
- **Database Schema Reference**: [`backend/docs/database.md`](backend/docs/database.md)
