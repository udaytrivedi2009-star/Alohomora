export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Multi-Vendor E-Commerce API (Project 1)',
    version: '1.0.0',
    description:
      'Complete REST API for the Axlero Solutions MERN Multi-Vendor E-Commerce Platform: Multi-role JWT Auth, Vendor Store & Product Management, Customer Cart/Wishlist/Checkout, Mock Payment Simulation, Multi-Vendor Order Tracking, Reviews & Ratings, and Admin Moderation.',
  },
  servers: [{ url: 'http://localhost:5000', description: 'Local Development Server' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  tags: [
    { name: 'Health' },
    { name: 'Auth' },
    { name: 'Categories' },
    { name: 'Products' },
    { name: 'Cart' },
    { name: 'Wishlist' },
    { name: 'Orders' },
    { name: 'Payments' },
    { name: 'Reviews' },
    { name: 'Vendor' },
    { name: 'Admin' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'API Health check',
        responses: { 200: { description: 'Service healthy' } },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a customer or vendor account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Asha Rao' },
                  email: { type: 'string', example: 'asha.new@example.com' },
                  password: { type: 'string', example: 'Password@123' },
                  role: { type: 'string', enum: ['customer', 'vendor'], default: 'customer' },
                  storeName: { type: 'string', example: 'Craft Studio' },
                  description: { type: 'string' },
                  phone: { type: 'string', example: '+91 98450 44444' },
                  address: { type: 'string', example: 'Bengaluru' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Registered with JWT token' }, 409: { description: 'Email already exists' } },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login and receive JWT token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'asha@example.com' },
                  password: { type: 'string', example: 'Password@123' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Authenticated' }, 401: { description: 'Invalid credentials' } },
      },
    },
    '/api/auth/firebase': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate customer using Firebase ID token (Google / Facebook)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['idToken'],
                properties: {
                  idToken: { type: 'string', example: 'eyJhbGciOiJSUzI1NiIs...' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Authenticated with JWT token' },
          400: { description: 'Missing idToken or email claim' },
          401: { description: 'Invalid or expired Firebase ID token' },
          403: { description: 'Account deactivated or non-customer role' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Current user & vendor profile if vendor' } },
      },
      patch: {
        tags: ['Auth'],
        summary: 'Update user display name',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Updated profile' } },
      },
    },
    '/api/auth/password': {
      patch: {
        tags: ['Auth'],
        summary: 'Change authenticated user password',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Password updated' }, 401: { description: 'Incorrect current password' } },
      },
    },
    '/api/categories': {
      get: {
        tags: ['Categories'],
        summary: 'List product categories',
        responses: { 200: { description: 'Category list' } },
      },
    },
    '/api/categories/{id}': {
      get: {
        tags: ['Categories'],
        summary: 'Get single category',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Category' }, 404: { description: 'Not found' } },
      },
    },
    '/api/vendors': {
      get: {
        tags: ['Vendor'],
        summary: 'List approved public vendor stores',
        responses: { 200: { description: 'Approved vendor profiles' } },
      },
    },
    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'Search and filter active products',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'categoryId', in: 'query', schema: { type: 'string' } },
          { name: 'vendorId', in: 'query', schema: { type: 'string' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['newest', 'price_asc', 'price_desc', 'rating'] } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'Paginated products' } },
      },
    },
    '/api/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get single product detail with vendor store & category',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product detail' }, 404: { description: 'Not found' } },
      },
    },
    '/api/products/{id}/reviews': {
      get: {
        tags: ['Reviews'],
        summary: 'List reviews for a product',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product reviews & rating summary' } },
      },
      post: {
        tags: ['Reviews'],
        summary: 'Submit a product review (customer)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 201: { description: 'Review created' } },
      },
    },
    '/api/cart': {
      get: { tags: ['Cart'], summary: 'Get customer cart', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Populated cart' } } },
      delete: { tags: ['Cart'], summary: 'Clear cart', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cleared cart' } } },
    },
    '/api/cart/items': {
      post: { tags: ['Cart'], summary: 'Add item to cart', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Updated cart' } } },
    },
    '/api/cart/items/{productId}': {
      patch: {
        tags: ['Cart'],
        summary: 'Update cart item quantity',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated cart' } },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Remove item from cart',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated cart' } },
      },
    },
    '/api/wishlist': {
      get: { tags: ['Wishlist'], summary: 'Get customer wishlist', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Wishlist' } } },
      delete: { tags: ['Wishlist'], summary: 'Clear wishlist', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cleared wishlist' } } },
    },
    '/api/reviews/my': {
      get: { tags: ['Reviews'], summary: 'List authenticated customer reviews', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Customer reviews' } } },
    },
    '/api/reviews/{id}': {
      delete: {
        tags: ['Reviews'],
        summary: 'Delete review (owner or admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Review deleted' } },
      },
    },
    '/api/wishlist/{productId}': {
      post: {
        tags: ['Wishlist'],
        summary: 'Add product to wishlist',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 201: { description: 'Updated wishlist' } },
      },
      delete: {
        tags: ['Wishlist'],
        summary: 'Remove product from wishlist',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated wishlist' } },
      },
    },
    '/api/orders': {
      post: { tags: ['Orders'], summary: 'Place multi-vendor order (from cart or explicit items)', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Order created' } } },
    },
    '/api/orders/my': {
      get: { tags: ['Orders'], summary: 'List customer orders', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Customer orders' } } },
    },
    '/api/orders/{id}': {
      get: {
        tags: ['Orders'],
        summary: 'Get order tracking detail',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Order detail' } },
      },
    },
    '/api/orders/{id}/cancel': {
      patch: {
        tags: ['Orders'],
        summary: 'Cancel customer order and restore stock',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Order cancelled' } },
      },
    },
    '/api/payments/mock': {
      post: {
        tags: ['Payments'],
        summary: 'Simulate mock checkout payment (card, upi, cod)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Payment processed' }, 402: { description: 'Simulated payment failure' } },
      },
    },
    '/api/vendor/dashboard': {
      get: { tags: ['Vendor'], summary: 'Vendor store stats & profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Vendor dashboard' } } },
    },
    '/api/vendor/profile': {
      get: { tags: ['Vendor'], summary: 'Get vendor store profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Vendor profile' } } },
      patch: { tags: ['Vendor'], summary: 'Update vendor store profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Updated vendor profile' } } },
    },
    '/api/vendor/products': {
      get: { tags: ['Vendor'], summary: 'List vendor products', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Vendor products' } } },
      post: { tags: ['Vendor'], summary: 'Create product (approved vendor only)', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Product created' } } },
    },
    '/api/vendor/products/{id}': {
      patch: {
        tags: ['Vendor'],
        summary: 'Update own product',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated product' } },
      },
      delete: {
        tags: ['Vendor'],
        summary: 'Delete own product',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' } },
      },
    },
    '/api/vendor/orders': {
      get: { tags: ['Vendor'], summary: 'List orders containing vendor items', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Vendor-scoped orders' } } },
    },
    '/api/vendor/orders/{id}/items/status': {
      patch: {
        tags: ['Vendor'],
        summary: 'Update item fulfilment status for vendor items in an order',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated order' } },
      },
    },
    '/api/admin/stats': {
      get: { tags: ['Admin'], summary: 'Platform overview stats', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Stats' } } },
    },
    '/api/admin/users': {
      get: { tags: ['Admin'], summary: 'List all users', security: [{ bearerAuth: [] }], responses: { 200: { description: 'User list' } } },
    },
    '/api/admin/users/{id}/status': {
      patch: {
        tags: ['Admin'],
        summary: 'Activate or deactivate user account',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'User status updated' } },
      },
    },
    '/api/admin/vendors': {
      get: { tags: ['Admin'], summary: 'List vendor applications/stores', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Vendors' } } },
    },
    '/api/admin/vendors/{userId}/approve': {
      patch: {
        tags: ['Admin'],
        summary: 'Approve vendor store',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Vendor approved' } },
      },
    },
    '/api/admin/vendors/{userId}/suspend': {
      patch: {
        tags: ['Admin'],
        summary: 'Suspend vendor store',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Vendor suspended' } },
      },
    },
    '/api/admin/categories': {
      post: { tags: ['Admin'], summary: 'Create category', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Created' } } },
    },
    '/api/admin/categories/{id}': {
      patch: {
        tags: ['Admin'],
        summary: 'Update category',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated' } },
      },
      delete: {
        tags: ['Admin'],
        summary: 'Delete category',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' } },
      },
    },
    '/api/admin/orders': {
      get: { tags: ['Admin'], summary: 'List all orders', security: [{ bearerAuth: [] }], responses: { 200: { description: 'All orders' } } },
    },
    '/api/admin/orders/{id}/status': {
      patch: {
        tags: ['Admin'],
        summary: 'Update order status (admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Order status updated' } },
      },
    },
  },
};
