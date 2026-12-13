# Database Documentation (Member 3)

MongoDB + Mongoose, TypeScript, Clean Architecture. Mongoose is used **only** in `infrastructure/`.

## ER diagram

```mermaid
erDiagram
    USER ||--o| VENDOR_PROFILE : "has (vendors only)"
    USER ||--o{ PRODUCT : "sells (vendorId)"
    CATEGORY ||--o{ PRODUCT : "contains"
    CATEGORY ||--o{ CATEGORY : "parent of"
    USER ||--o{ ORDER : "places (customerId)"
    ORDER ||--|{ ORDER_ITEM : "embeds"
    PRODUCT ||--o{ ORDER_ITEM : "referenced by"
    USER ||--o{ ORDER_ITEM : "fulfils (vendorId)"
    USER ||--o{ REVIEW : "writes (customerId)"
    PRODUCT ||--o{ REVIEW : "receives"
    USER ||--o| CART : "has (customerId)"
    USER ||--o| WISHLIST : "has (customerId)"
```

## Key design decisions
1. `Product.vendorId` and `OrderItem.vendorId` store the vendor's **User `_id`** (what the JWT carries), so ownership checks need no extra lookup.
2. `VendorProfile` is separate from `User`: admin can approve/suspend a store without touching auth data.
3. Order items **snapshot** `name` and `priceAtPurchase`, and each carries `vendorId` + `itemStatus`. One order can span many vendors; each vendor updates only their own lines.
4. `passwordHash` is `select: false`; repositories only return it when `findByEmail(email, true)` is called (login).
5. Reviews automatically recalculate and update `ratingAvg` and `ratingCount` on the corresponding product document upon creation or deletion.
6. Cart and Wishlist support per-customer state management with atomic operations (`$addToSet`, `$pull`, `$inc`).

## Collections

### users
| Field | Type | Required | Notes |
|---|---|---|---|
| name | String | yes | 2-60 chars |
| email | String | yes | unique, lowercase, regex-validated |
| passwordHash | String | yes | bcrypt, `select:false` |
| role | String | yes | `admin` / `vendor` / `customer` (default customer) |
| isActive | Boolean | no | default true |
| createdAt / updatedAt | Date | auto | |

### vendorprofiles
| Field | Type | Required | Notes |
|---|---|---|---|
| userId | ObjectId -> User | yes | unique (1 profile per vendor) |
| storeName | String | yes | unique, 2-80 chars |
| description, address | String | no | |
| logoUrl | String | no | must be http(s) |
| phone | String | no | regex-validated |
| status | String | yes | `pending` (default) / `approved` / `suspended` |

### categories
| Field | Type | Required | Notes |
|---|---|---|---|
| name | String | yes | unique |
| slug | String | yes | unique, `lower-kebab-case` |
| parentId | ObjectId -> Category | no | for sub-categories |
| isActive | Boolean | no | default true |

### products
| Field | Type | Required | Notes |
|---|---|---|---|
| vendorId | ObjectId -> User | yes | owner |
| categoryId | ObjectId -> Category | yes | |
| name | String | yes | 2-120 chars |
| description | String | no | max 4000 |
| price | Number | yes | >= 0 |
| stock | Number | yes | integer >= 0 |
| images | [{url, publicId}] | no | max 8; URLs only |
| status | String | no | `active` / `draft` / `archived` |
| ratingAvg / ratingCount | Number | no | 0-5 / >= 0 |

### orders
| Field | Type | Required | Notes |
|---|---|---|---|
| customerId | ObjectId -> User | yes | |
| items[] | embedded | yes | at least 1 |
| items[].productId | ObjectId -> Product | yes | |
| items[].vendorId | ObjectId -> User | yes | |
| items[].name, priceAtPurchase | String, Number | yes | snapshots |
| items[].quantity | Number | yes | integer >= 1 |
| items[].itemStatus | String | no | `pending/processing/shipped/delivered/cancelled` |
| shippingAddress | embedded | yes | fullName, phone, line1, line2, city, state, postalCode, country |
| totalAmount | Number | yes | sum of price x quantity |
| paymentStatus | String | no | `pending/paid/failed/refunded` |
| status | String | no | `pending/confirmed/shipped/delivered/cancelled` |

### reviews
| Field | Type | Required | Notes |
|---|---|---|---|
| productId | ObjectId -> Product | yes | product reviewed |
| customerId | ObjectId -> User | yes | reviewer |
| rating | Number | yes | integer 1 to 5 |
| title | String | no | max 120 chars |
| comment | String | no | max 2000 chars |
| isVerifiedPurchase | Boolean | no | default false |

### carts
| Field | Type | Required | Notes |
|---|---|---|---|
| customerId | ObjectId -> User | yes | unique (1 cart per customer) |
| items[] | embedded | no | `[{ productId, quantity }]` |

### wishlists
| Field | Type | Required | Notes |
|---|---|---|---|
| customerId | ObjectId -> User | yes | unique (1 wishlist per customer) |
| productIds | ObjectId[] -> Product | no | list of saved product IDs |

## Indexes
| Collection | Index | Why |
|---|---|---|
| users | `{email:1}` unique | login lookup, no duplicates |
| users | `{role:1}` | admin user lists |
| vendorprofiles | `{userId:1}` unique | 1 profile per vendor, fast lookup |
| vendorprofiles | `{storeName:1}` unique | no duplicate store names |
| vendorprofiles | `{status:1}` | admin approval queue |
| categories | `{slug:1}` unique, `{name:1}` unique, `{parentId:1}` | URLs, tree browsing |
| products | `{vendorId:1, createdAt:-1}` | vendor dashboard |
| products | `{categoryId:1, price:1}` | category + price filter |
| products | `{status:1, createdAt:-1}` | public listing |
| products | text on `name`, `description` | search |
| orders | `{customerId:1, createdAt:-1}` | customer order history |
| orders | `{"items.vendorId":1, createdAt:-1}` | vendor orders |
| orders | `{status:1}` | admin filters |
| reviews | `{productId:1, customerId:1}` unique | 1 review per user per product |
| reviews | `{productId:1, createdAt:-1}` | product page review list |
| reviews | `{customerId:1, createdAt:-1}` | customer review history |
| carts | `{customerId:1}` unique | customer cart lookup |
| wishlists | `{customerId:1}` unique | customer wishlist lookup |

## Validation layers
1. **Domain entities** (`User`, `Product`, `Review`): validate before anything reaches the DB.
2. **Mongoose schema**: `required`, `min/max`, `enum`, `match`, integer validators, unique indexes.
3. **Request level** (Member 2): add zod/express-validator in controllers.

## Vendor ownership (Week 2)
`MongoProductRepository.update/delete/findByIdAndVendor` always query `{ _id, vendorId }`. A vendor touching someone else's product gets `null`/`false` (map to 404/403 in the service). `update` whitelists fields, so `vendorId` can never be changed.

## Seed data
`npm run seed` (clears and re-inserts; refuses when `NODE_ENV=production`).
Password for every seeded account: `Password@123`
