# Admin and Vendor Frontend

This frontend package is the Admin + Vendor UI implementation. It is intended to be copied into the team's existing repository without replacing the backend or `.git` directory.

## Run
```bash
cd frontend
npm install
npm run dev
```

## Current frontend areas
- Role selection and login/signup demo screens
- Admin dashboard, vendor list, products, categories, orders, customers, reports and settings
- Vendor dashboard, own products, orders, store profile and settings
- Search/filter controls, forms, status changes, product image preview and local browser persistence

## Important integration note
The current UI uses seeded demo records and browser local storage. It is not yet connected to MongoDB or the team's backend. Replace demo persistence with the shared Axios API layer after Divyanshi, Uday and Jatin agree the API contract. Do not treat browser-side role selection or local storage as security. Backend JWT/RBAC must enforce all access.

## Suggested integration sequence
1. Confirm auth response and token transport with Divyanshi.
2. Confirm product/category/order/dashboard/store endpoints with Uday.
3. Confirm exact schema field names and IDs with Jatin.
4. Add API functions under `src/api/` and replace demo actions screen by screen.
5. Test Admin and Vendor roles independently; verify vendor cannot access another vendor's records.
