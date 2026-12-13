# Database & Models Module (Member 3 - Weeks 1–3)

This folder contains the complete, self-contained Database layer for the Multi-Vendor E-Commerce platform (`Project1_internship`).

## Architecture Overview (Clean Architecture)
- **Domain Entities** (`src/domain/entities/`): Pure TypeScript classes and records (`User`, `Product`, `Category`, `VendorProfile`, `Order`, `Review`, `Cart`, `Wishlist`) with domain-level validation. Zero framework dependencies.
- **Repository Interfaces** (`src/domain/repositories/`): Abstract contracts decoupled from the database engine.
- **Mongoose Models** (`src/infrastructure/database/models/`): Mongoose schemas, field validators, compound indexes, and relations.
- **Mongo Repositories** (`src/infrastructure/repositories/`): Concrete repository implementations with vendor ownership isolation and atomic transactions.
- **Database Config** (`src/config/`): Connection handling with exponential retries and environment validation.
- **Seed Script** (`src/seed/`): Idempotent database population with initial users, vendors, categories, products, orders, and reviews.

## Setup & Verification

```bash
cd Database
cp .env.example .env      # Configure your MONGO_URI and JWT_SECRET
npm install
npm run typecheck         # Verify TypeScript compilation
npm test                  # Run unit test suite
npm run db:ping           # Test MongoDB connection
npm run seed              # Populate test data
```

## How Team Members Interface With This Module
- **Member 2 (Auth & Core APIs)**: Inject `IUserRepository` and `IVendorProfileRepository` into `AuthService`.
- **Member 2 / 4 (Vendor Product Management)**: Inject `IProductRepository` into `ProductService`. Vendor-scoped operations (`update`, `delete`, `findByIdAndVendor`) strictly require `vendorId` to prevent cross-vendor modifications.
- **Member 5 (Customer Shopping Experience)**: Use `ICartRepository`, `IWishlistRepository`, `IReviewRepository`, and `IOrderRepository`.
- **Member 6 (Testing & Documentation)**: See `docs/database.md` for complete schema tables, indexes, ER diagrams, and sample payloads.
