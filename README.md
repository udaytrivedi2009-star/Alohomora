\# E-Shop Marketplace – UI/UX Wireframe Documentation



\## 1. Project Overview

This folder contains ten wireframe pages for the E-Shop Marketplace website. They cover the customer shopping experience and the admin store-management area.



A wireframe is a basic visual plan of a webpage. It shows the layout, content sections, navigation, controls, and placement of elements before final UI design and coding.



\## 2. Why Are Wireframes Used?

Wireframes help the project team to:

\- Plan each page layout before development starts.

\- Decide where menus, buttons, forms, images, and information should appear.

\- Understand how users move between pages.

\- Check whether important actions are easy to find.

\- Discuss requirements and collect feedback early.

\- Identify missing sections or confusing steps before coding.

\- Give frontend developers a structural reference.

\- Reduce avoidable design changes and rework.



Wireframes focus on structure and user flow. They are not the final visual design and do not define final colors, fonts, images, or styling.



\## 3. The Ten Wireframe Pages



\### 01. Admin Login Page

\*\*Purpose:\*\* Secure entry point for the store administrator.



\*\*Elements:\*\* E-Shop logo, introductory panel, email field, password field with visibility control, Login button, Google and Facebook sign-in options, Forgot Password link, and Sign Up link.



\*\*Expected functionality:\*\* Admin enters credentials; the system validates them; successful login opens the Admin Dashboard; invalid details show an error; password recovery starts a reset process. Admin access must be protected by role-based permissions.



\### 02. Customer Login Page

\*\*Purpose:\*\* Allows customers to sign in to their E-Shop account.



\*\*Elements:\*\* E-Shop logo, welcome message, email field, password field, Login button, Google and Facebook sign-in options, and Sign Up link.



\*\*Expected functionality:\*\* Existing customers sign in; the system validates credentials; successful login opens the shopping experience; new customers can go to registration; incorrect details show a clear error.



\### 03. Admin Dashboard

\*\*Purpose:\*\* Gives the administrator an overview of store activity and links to management tools.



\*\*Elements:\*\* Sidebar links for Dashboard, Manage Products, Manage Orders, Manage Users, Reports, Settings, and Logout; summary cards for Total Products, Total Orders, Total Users, and Total Revenue; Sales Overview chart; Recent Orders list with IDs, amounts, and statuses.



\*\*Expected functionality:\*\* Admin reviews store statistics, opens management sections, checks sales trends and recent orders, accesses reports/settings, and logs out securely.



\### 04. Customer Homepage

\*\*Purpose:\*\* Main starting page for customers to discover products and begin shopping.



\*\*Elements:\*\* Header and navigation, search field, cart and account icons, welcome/hero banner with Shop Now action, Shop by Categories, and Best Deals for You.



\*\*Expected functionality:\*\* Customer searches for products, browses categories, opens featured products, uses the cart/account controls, and selects Shop Now to start browsing.



\### 05. Products Listing Page

\*\*Purpose:\*\* Displays products so customers can browse, compare, filter, and select items.



\*\*Elements:\*\* Header, search field, category list (All Categories, Electronics, Fashion, Home \& Living, Beauty, Sports, Books), sorting control, product cards with image area, name, price, and Add to Cart button.



\*\*Expected functionality:\*\* Customer filters by category, changes sort order, searches for products, opens a product details page, and adds products to the cart.



\### 06. Product Details Page

\*\*Purpose:\*\* Shows information about one selected product before purchase.



\*\*Elements:\*\* Main product image and thumbnails, product name (Wireless Headphones in the reference), rating/review count, current and original price, discount label, description, quantity selector, Add to Cart, Add to Wishlist, and Description/Reviews/Shipping tabs.



\*\*Expected functionality:\*\* Customer views images and product information, checks ratings/reviews, chooses quantity, adds the item to the cart or wishlist, and reads description, review, and shipping details.



\### 07. Cart Page

\*\*Purpose:\*\* Lets customers review selected items before checkout.



\*\*Elements:\*\* Cart product list, product image/name/price, quantity controls, item totals, remove control, total amount, Continue Shopping, and Proceed to Checkout.



\*\*Expected functionality:\*\* Customer reviews items, changes quantities, removes products, sees the cart total update, continues shopping, or proceeds to checkout.



\### 08. My Orders Page

\*\*Purpose:\*\* Allows a signed-in customer to review current and previous orders.



\*\*Elements:\*\* Order list, order/product image area, order ID and date, status labels such as Delivered, Shipped, and Pending, and View Details links.



\*\*Expected functionality:\*\* Customer views order history, checks order status, and opens View Details for more information. Orders must be shown only to the appropriate signed-in customer.



\### 09. About Us Page

\*\*Purpose:\*\* Introduces the E-Shop business and explains its service benefits.



\*\*Elements:\*\* Header/navigation, About Us heading, banner/image area, business introduction, and service highlights: Fast Delivery, Secure Payments, and 24/7 Support.



\*\*Expected functionality:\*\* Customer learns about the marketplace and its service benefits, then uses navigation to continue shopping or visit another page.



\### 10. Contact Page

\*\*Purpose:\*\* Provides ways for customers to contact the E-Shop team.



\*\*Elements:\*\* Contact Us heading, phone number, support email, business address, form fields for name/email/message, and Send Message button.



\*\*Expected functionality:\*\* Customer reads contact information, completes the form, and submits a message. The system validates the fields and displays a success or error response. The message must be connected to a configured support channel.



\## 4. Suggested User Flows



\### Customer Flow

Customer Homepage → Products Listing → Product Details → Add to Cart → Cart → Checkout



Other paths:

\- Customer Login → Customer Homepage

\- Customer Homepage → My Orders → View Details

\- Customer Homepage → About Us

\- Customer Homepage → Contact



\### Admin Flow

Admin Login → Admin Dashboard → Manage Products / Manage Orders / Manage Users / Reports / Settings → Logout



\## 5. Suggested Image File Names

\- `01-admin-login-page.png` – Admin Login

\- `02-customer-login-page.png` – Customer Login

\- `03-admin-dashboard.png` – Admin Dashboard

\- `04-customer-homepage.png` – Customer Homepage

\- `05-products-listing-page.png` – Products Listing

\- `06-product-details-page.png` – Product Details

\- `07-cart-page.png` – Cart

\- `08-my-orders-page.png` – My Orders

\- `09-about-us-page.png` – About Us

\- `10-contact-page.png` – Contact

\- `00-all-eshop-wireframes-preview.png` – Combined preview of all ten pages



\## 6. Notes for Development

\- Use these wireframes as a structural reference for the ten pages.

\- Confirm exact requirements, validation rules, and permissions with the project team.

\- Social sign-in buttons are shown in the design; their actual authentication integrations must be configured separately.

\- The payment process is not fully specified in these wireframes. Confirm checkout and payment requirements before implementation.

\- Sample product names, prices, ratings, order IDs, and dashboard figures are illustrative and should be connected to real application data.

\- Make the final pages responsive for desktop, tablet, and mobile.

\- Protect customer and admin pages according to user roles.



\## 7. Design Summary

\*\*Deliverable:\*\* E-Shop Marketplace wireframes  

\*\*Pages covered:\*\* 10  

\*\*Main use:\*\* Layout planning, user-flow discussion, requirement review, and frontend development reference  

\*\*Next step:\*\* Review the wireframes with the team, confirm requirements, then prepare final high-fidelity UI designs and a clickable prototype.

