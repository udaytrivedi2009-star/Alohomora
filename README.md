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
# <img src="https://img.icons8.com/fluency/48/design.png" alt="Logo" width="32" align="absmiddle" /> Final UI/UX Design System & Modules

[![Status](https://img.shields.io/badge/Status-Final%20Design-2ea44f?style=flat-square)](#)
[![Modules](https://img.shields.io/badge/Modules-Customer%20%7C%20Vendor%20%7C%20Admin-6f42c1?style=flat-square)](#modules-overview)
[![Platform](https://img.shields.io/badge/Platform-Web%20%26%20Marketplace%20UI-0969da?style=flat-square)](#)

# Alohomora — UI/UX Design & Wireframes

## Overview

This directory covers the complete UI/UX design work for the **Alohomora Multi-Vendor Marketplace**, organized into **Final Design** (`./Final-Design/`) and **Wireframes** (`./Wireframes/`) across three core portals: **Admin**, **Customer**, and **Vendor**.

---

## Directory Structure

* **`Final-Design/`** — Finalized UI/UX screens and documentation for **Admin** (`./Final-Design/Admin/`), **Customer** (`./Final-Design/customer/`), and **Vendor** (`./Final-Design/Vendor/`).
* **`Wireframes/`** — Low-to-mid fidelity wireframe screens and documentation for **Admin** (`./Wireframes/Admin/`), **Customer** (`./Wireframes/Customer/`), and **Vendor** (`./Wireframes/Vendor/`).

---

## 1. Final Design (`./Final-Design/`)

| # | Module | Folder | Included Screens | Summary |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Admin Portal** | `./Final-Design/Admin/` | `admin.webp`, `vendor.webp`, `customer.webp`, `product.webp`, `pending.webp`, `report.webp`, `store.webp`, `LogOut.webp` | Finalized admin screens for orders & dashboard, vendors, customers, products, pending approvals, reports, store settings, and logout. |
| 2 | **Customer Storefront** | `./Final-Design/customer/` | `home.jpeg`, `shop.jpeg`, `deals.jpeg`, `arrivals.jpeg`, `vendors.jpeg`, `about .png` | Finalized customer screens for home, shop, deals, new arrivals, vendors directory, and about page. |
| 3 | **Vendor Portal** | `./Final-Design/Vendor/` | `v1.png` – `v8.png` | Finalized vendor portal design screens across 8 views (`v1.png` through `v8.png`). |

---

## 2. Wireframes (`./Wireframes/`)

| # | Module | Folder | Included Screens | Summary |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Admin Wireframes** | `./Wireframes/Admin/` | `Alohomora_Admin_Wireframes-1.jpg` – `8.jpg` | 8 wireframe screens covering dashboard & orders, vendors, customers, products, approvals, analytics reports, store settings, and logout confirmation. |
| 2 | **Customer Wireframes** | `./Wireframes/Customer/` | `Alohomora_Wireframe_1_About.png` – `6_Vendors.png` | 6 wireframe screens covering about, arrivals, deals, home, shop, and vendors flows. |
| 3 | **Vendor Wireframes** | `./Wireframes/Vendor/` | `Alohomora_Vendor_Wireframe_1_Dashboard.png` – `8_Support.png` | 8 wireframe screens covering dashboard, my store, products, orders, inventory, analytics, profile, and support. |

---

## Module & Folder README Links

### Final Design READMEs
* [Final Design README](./Final-Design/README.md)
* [Admin Final Design README](./Final-Design/Admin/README.md)
* [Customer Final Design README](./Final-Design/customer/README.md)
* [Vendor Final Design README](./Final-Design/Vendor/README.md)

### Wireframes READMEs
* [Wireframes README](./Wireframes/README.md)
* [Admin Wireframes README](./Wireframes/Admin/README.md)
* [Customer Wireframes README](./Wireframes/Customer/README.md)
* [Vendor Wireframes README](./Wireframes/Vendor/README.md)
