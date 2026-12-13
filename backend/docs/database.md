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
```

## Key design decisions
1. `Product.vendorId` and `OrderItem.vendorId` store the vendor's **User `_id`** (what the JWT carries), so ownership checks need no extra lookup.
2. `VendorProfile` is separate from `User`: admin can approve/suspend a store without touching auth data.
3. Order items **snapshot** `name` and `priceAtPurchase`, and each carries `vendorId` + `itemStatus`. One order can span many vendors; each vendor updates only their own lines.
4. `passwordHash` is `select: false`; repositories only return it when `findByEmail(email, true)` is called (login).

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
| images | [{url, publicId}] | no | max 8; URLs only, upload handled by backend |
| status | String | no | `active` / `draft` / `archived` |
| ratingAvg / ratingCount | Number | no | 0-5 / >= 0 (updated by reviews in Week 4) |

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
| products | text on `name`, `description` | search (Week 3) |
| orders | `{customerId:1, createdAt:-1}` | customer order history |
| orders | `{"items.vendorId":1, createdAt:-1}` | vendor orders |
| orders | `{status:1}` | admin filters |

## Validation layers
1. **Domain entities** (`User`, `Product`): validate before anything reaches the DB.
2. **Mongoose schema**: `required`, `min/max`, `enum`, `match`, integer validators, unique indexes.
3. **Request level** (Member 2): add zod/express-validator in controllers.

## Vendor ownership (Week 2)
`MongoProductRepository.update/delete/findByIdAndVendor` always query `{ _id, vendorId }`. A vendor touching someone else's product gets `null`/`false` (map to 404/403 in the service). `update` whitelists fields, so `vendorId` can never be changed.

## Seed data
`npm run seed` (clears and re-inserts; refuses when `NODE_ENV=production`).
Password for every seeded account: `Password@123`

| Role | Email |
|---|---|
| admin | admin@marketplace.com |
| vendor (approved) | techhub@marketplace.com, homestyle@marketplace.com |
| vendor (pending) | fashionista@marketplace.com |
| customer | asha@, ravi@, meena@, karthik@, priya@example.com |

Contents: 9 users, 3 vendor profiles, 6 categories, 20 products (2 drafts from the pending vendor), 5 orders (order 3 spans Tech Hub and Home Style).

## Sample API payloads

**POST /api/auth/register**
```json
{ "name": "Asha Rao", "email": "asha@example.com", "password": "Password@123", "role": "customer" }
```

**POST /api/auth/register** (vendor, creates User + VendorProfile with status `pending`)
```json
{
  "name": "Tech Hub Owner", "email": "techhub@marketplace.com", "password": "Password@123", "role": "vendor",
  "storeName": "Tech Hub", "phone": "+91 98450 11111", "address": "Indiranagar, Bengaluru"
}
```

**POST /api/auth/login**
```json
{ "email": "techhub@marketplace.com", "password": "Password@123" }
```

**POST /api/products** (vendor token; `vendorId` comes from the JWT, never from the body)
```json
{
  "name": "Wireless Mouse",
  "description": "2.4GHz ergonomic mouse",
  "price": 799,
  "stock": 50,
  "categoryId": "<categoryObjectId>",
  "images": [{ "url": "https://picsum.photos/seed/mouse/600/600", "publicId": "mouse_01" }]
}
```

**PUT /api/products/:id** (vendor token, only own product)
```json
{ "price": 749, "stock": 42 }
```

**POST /api/categories** (admin)
```json
{ "name": "Home & Kitchen" }
```

**PATCH /api/admin/vendors/:userId/approve** (admin): no body.

**POST /api/orders** (customer token; server reads each product's `vendorId`, name and price, and computes `totalAmount`)
```json
{
  "items": [
    { "productId": "<productId1>", "quantity": 1 },
    { "productId": "<productId2>", "quantity": 2 }
  ],
  "shippingAddress": {
    "fullName": "Asha Rao", "phone": "+91 90000 00000", "line1": "12, MG Road",
    "city": "Bengaluru", "state": "Karnataka", "postalCode": "560001", "country": "India"
  }
}
```

**PATCH /api/vendor/orders/:orderId/items/status** (vendor token)
```json
{ "itemStatus": "shipped" }
```
