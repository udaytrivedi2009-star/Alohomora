# Database & Models: Weeks 1-2 (Member 3)

Drop the `src/` contents into the shared backend repo (same folders: `config`, `domain`, `infrastructure`).
If the shared repo already has `package.json`, just install the deps: `npm i mongoose dotenv bcryptjs` and `npm i -D tsx typescript @types/node @types/bcryptjs`.

## Run
```bash
cp .env.example .env      # set MONGO_URI (local or Atlas) and JWT_SECRET
npm install
npm run db:ping           # tests the connection
npm run seed              # loads sample data and prints login credentials
npm run typecheck
```

## What is included
| Checklist item | Location |
|---|---|
| User / VendorProfile / Product / Category / Order schemas | `src/infrastructure/database/models/` |
| Customer-vendor relationships, references, indexes | models + `docs/database.md` |
| Data validation | `src/domain/entities/` + Mongoose validators |
| Repository interfaces | `src/domain/repositories/` |
| Mongo repositories (vendor-scoped product CRUD, vendor approve) | `src/infrastructure/repositories/` |
| Sample seed data | `src/seed/seed.ts` |
| DB docs + sample payloads + ERD | `docs/database.md` |

## How the team uses it
- Member 2: `AuthService` takes `IUserRepository` (+ `IVendorProfileRepository` for vendor registration) via constructor. Use `new MongoUserRepository()` in the composition root. Login uses `findByEmail(email, true)`.
- Week 2 `ProductService` takes `IProductRepository`; pass `req.user.id` as `vendorId` into `update` / `delete`.
- Member 6: payloads are in `docs/database.md`; turn them into Postman examples.

## Suggested commits
```
feat(db): add mongoose connection and env validation
feat(db): add user, vendor profile, category, product and order schemas
feat(domain): add User and Product entities with validation
feat(domain): add repository interfaces
feat(db): implement mongo repositories with vendor-scoped product writes
feat(db): add indexes
feat(seed): add idempotent seed script
docs(db): add ERD, collection tables and sample payloads
```

## Antigravity next steps
1. Open this folder as the workspace, Planning mode on.
2. Prompt: "Review the code in src against docs/database.md. Run npm install, npm run typecheck and npm run seed against my MONGO_URI, fix any errors, and write unit tests for the Product and User entities and for vendor-scoped update/delete in MongoProductRepository. Suggest a Conventional Commit after each step."
3. After Week 2 merges: ask it to add review/rating aggregation (`ratingAvg` / `ratingCount`) and a stock-decrement transaction for order placement (Weeks 3-4).

## Notes
- Uses `bcryptjs` (pure JS, no native build issues on Windows). Hashes are compatible with `bcrypt`.
- Not yet run against a live MongoDB (typecheck passes). Run `npm run seed` once on your machine to confirm.
