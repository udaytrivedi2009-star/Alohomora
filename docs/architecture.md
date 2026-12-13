# System Architecture & Diagrams

## 1. High-Level Architecture (MERN + Clean Architecture)

```mermaid
flowchart LR
    UI["React + Vite Frontend\n(Customer / Vendor / Admin)"] -->|REST JSON + JWT| API["Express.js HTTP Layer\n(Routes, Zod, Auth & RBAC)"]
    API --> SVC["Application Services\n(Auth, Product, Cart, Order, Payment, Review)"]
    SVC --> REPO["Domain Repository Interfaces"]
    REPO --> MONGO["Mongoose Repositories & Models"]
    MONGO --> DB[("MongoDB")]
    API --> SWAGGER["Swagger UI (/api-docs)"]
```

## 2. Multi-Vendor Checkout & Order Tracking Flow

```mermaid
sequenceDiagram
    actor Customer
    participant API as Express API
    participant ProductRepo
    participant OrderRepo
    actor VendorA
    actor VendorB

    Customer->>API: POST /api/orders (shippingAddress, paymentMethod)
    API->>ProductRepo: decrementStock() atomically per item
    API->>OrderRepo: Create multi-vendor Order (items tagged with vendorId)
    API-->>Customer: 201 Created (Order ID)
    Customer->>API: POST /api/payments/mock (card / upi / cod)
    API->>OrderRepo: Update paymentStatus=paid, status=confirmed
    VendorA->>API: PATCH /api/vendor/orders/:id/items/status (shipped)
    VendorB->>API: PATCH /api/vendor/orders/:id/items/status (delivered)
    API-->>Customer: GET /api/orders/:id (per-vendor itemStatus + timeline)
```

## 3. Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o| VENDOR_PROFILE : "has (vendor)"
    USER ||--o{ PRODUCT : "owns (vendorId)"
    CATEGORY ||--o{ PRODUCT : "groups"
    USER ||--o{ ORDER : "places (customerId)"
    ORDER ||--|{ ORDER_ITEM : "contains"
    PRODUCT ||--o{ ORDER_ITEM : "purchased in"
    USER ||--o| CART : "owns"
    USER ||--o| WISHLIST : "owns"
    USER ||--o{ REVIEW : "writes"
    PRODUCT ||--o{ REVIEW : "receives"
```

## 4. Role-Based Access Control (RBAC) Matrix

| Capability | Public | Customer | Vendor | Admin |
|---|---|---|---|---|
| Browse / Search Products & Categories | Yes | Yes | Yes | Yes |
| Cart, Wishlist, Place Order, Mock Payment | No | Yes | No | No |
| Write Product Reviews | No | Yes | No | No |
| Manage Own Store & Own Products | No | No | Yes (Approved) | No |
| Fulfil Vendor-Scoped Order Items | No | No | Yes | No |
| Approve / Suspend Vendors | No | No | No | Yes |
| Manage Categories, Users, All Orders | No | No | No | Yes |
