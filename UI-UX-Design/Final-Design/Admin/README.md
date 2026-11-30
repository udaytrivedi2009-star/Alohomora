# Admin Portal UI/UX Design

## Overview

This folder contains UI/UX design documentation and assets for the **Admin** module of the **Alohomora Multi-Vendor Marketplace**[cite: 2, 28]. These screens define the administrative layout, navigation hierarchy, data management tables, analytics visualizations, and system configuration flows[cite: 2, 3, 4, 5, 6, 7, 8, 9].

---

## Screen Overview

| # | Screen Name | File Name | Description |
| :--- | :--- | :--- | :--- |
| 1 | **Dashboard & Orders** | `admin.webp` | KPI summary cards (`Total Orders`, `Pending Orders`, `Completed Orders`, `Total Revenue`) paired with a searchable, filterable Orders List table and pagination[cite: 2]. |
| 2 | **Vendors Management** | `vendor.webp` | Registered store vendors directory with status and category filters, product/revenue stats, and vendor management actions[cite: 9]. |
| 3 | **Customers Directory** | `customer.webp` | Customer overview cards (`Total Customers`, `Active Customers`, `New This Month`, `Average LTV`), CSV export, and customer status table[cite: 3]. |
| 4 | **Products Catalog** | `product.webp` | Product catalog table with thumbnails, categories, assigned vendors, pricing, stock counts, stock status badges, and edit/delete actions[cite: 6]. |
| 5 | **Pending Approvals** | `pending.webp` | Queue for reviewing vendor registrations, product listings, and user requests with one-click review actions[cite: 5]. |
| 6 | **Reports & Analytics** | `report.webp` | Analytics view featuring Comparative Sales (`Revenue` vs. `Orders`), Top Selling Products bar chart, Sales by Category chart, and Vendor Performance table[cite: 7]. |
| 7 | **Store Settings** | `store.webp` | Tabbed settings view (`General`, `Payments`, `Notifications`, `Team`, `Integrations`) for store identity, URL, contact details, and logo upload[cite: 8]. |
| 8 | **Logout Confirmation** | `LogOut.webp` | Confirmation modal prompt (`Are you sure you want to log out?`) with `Cancel` and `Log Out` actions[cite: 4]. |

---

## Design Previews

### 1. Dashboard & Orders
![Dashboard & Orders](./admin.webp)

### 2. Vendors Management
![Vendors Management](./vendor.webp)

### 3. Customers Directory
![Customers Directory](./customer.webp)

### 4. Products Catalog
![Products Catalog](./product.webp)

### 5. Pending Approvals
![Pending Approvals](./pending.webp)

### 6. Reports & Analytics
![Reports & Analytics](./report.webp)

### 7. Store Settings
![Store Settings](./store.webp)

### 8. Logout Confirmation
![Logout Confirmation](./LogOut.webp)

---

## Layout & Navigation Highlights

* **Persistent Left Sidebar:** Direct navigation across `Dashboard`, `Vendors`, `Customers`, `Products`, `Orders`, `Approvals`, `Reports`, `Settings`, and `Logout`[cite: 2, 3, 4, 5, 6, 7, 8, 9].
* **Top Header Bar:** Displays **Alohomora Admin Panel** branding, notifications icon, and admin profile badge[cite: 2, 3, 6, 9].
* **Actionable Data Views:** Combines summary metrics, search/filter controls, status indicators, and row-level actions across operational screens[cite: 2, 3, 5, 6, 9].
