# KickSphere E-Commerce Application

KickSphere is a full-stack e-commerce web application dedicated to premium footwear. It features a responsive frontend, a secure Node.js/Express backend, custom authentication, shopping cart functionality, and PayPal Sandbox integration for checkout. This project is built to showcase a complete end-to-end shopping experience.

## ✨ Features
- **User Authentication**: Secure registration and login using JWT (JSON Web Tokens) and bcrypt for password hashing.
- **Product Catalog**: Browse, search, and filter footwear products by category.
- **Shopping Cart**: Client-side cart management allowing users to add, update, and remove items before checkout.
- **Secure Checkout**: Integrated PayPal Sandbox API for processing simulated payments.
- **Order Management**: Personalized order history for users to track their past purchases.
- **Responsive UI**: Modern, dark-themed design with glassmorphism effects and micro-animations, optimized for all devices.

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose Object Modeling)
- **Authentication**: jsonwebtoken (JWT), bcryptjs
- **Payments**: PayPal REST API v2
- **Containerization**: Docker, Docker Compose

## 📁 Project Structure

```text
d:\Software\Kicksphere\
├── config/
│   └── db.js                 # MongoDB connection configuration
├── controllers/
│   ├── authController.js     # Login, register, and profile logic
│   ├── orderController.js    # Order creation and retrieval logic
│   ├── paypalController.js   # PayPal API integration logic
│   └── productController.js  # Product fetch and search logic
├── middleware/
│   └── auth.js               # JWT verification middleware
├── models/
│   ├── Order.js              # Order database schema
│   ├── Product.js            # Product database schema
│   └── User.js               # User database schema
├── public/                   # Static frontend assets
│   ├── css/
│   │   └── style.css         # Main stylesheet
│   ├── js/                   # Frontend JavaScript files
│   ├── index.html            # Landing page
│   ├── products.html         # Product listing page
│   ├── product-detail.html   # Single product view
│   ├── cart.html             # Shopping cart page
│   ├── checkout.html         # Checkout and payment page
│   ├── login.html            # User login page
│   ├── register.html         # User registration page
│   └── orders.html           # Order history page
├── routes/
│   ├── authRoutes.js         # Authentication API routes
│   ├── orderRoutes.js        # Order API routes
│   ├── paypalRoutes.js       # PayPal API routes
│   └── productRoutes.js      # Product API routes
├── Dockerfile                # Docker image configuration
├── docker-compose.yml        # Docker compose configuration
├── seed.js                   # Database seed script for initial product data
└── server.js                 # Express server entry point
```

## 🔌 API Reference

### Authentication API (`/api/auth`)
- `POST /register`: Register a new user account.
- `POST /login`: Authenticate a user and return a JWT.
- `GET /profile`: Get the logged-in user's profile (Requires Auth Header).

### Product API (`/api/products`)
- `GET /`: Retrieve all products (supports `?category=Name` filtering).
- `GET /search`: Search products by name or brand (e.g., `?q=Nike`).
- `GET /:id`: Retrieve a specific product by ID.
- `POST /`: Add a new product to the catalog.
- `PUT /:id` / `DELETE /:id`: Update or remove a product.

### Order API (`/api/orders`)
- `POST /`: Create a new order (Optional Auth: links order to user if logged in).
- `GET /`: Retrieve all orders (If logged in, retrieves only user's orders).
- `GET /:id`: Retrieve details for a specific order.

### PayPal API (`/api/paypal`)
- `POST /create-order`: Generates a PayPal order ID for the frontend button.
- `POST /capture-order`: Captures the payment after user approval.

## 🚀 Getting Started

### Local Development

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Ensure an `.env` file exists in the root directory with the following containing:
   `MONGODB_URI`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE=sandbox`, and `JWT_SECRET`.

3. **Seed Database (Optional)**
   ```bash
   node seed.js
   ```

4. **Start the Server**
   ```bash
   npm start
   # Server will run on http://localhost:3000
   ```

### Docker Deployment

To run the application entirely through Docker:

```bash
docker-compose up --build -d
```
The application will be accessible at `http://localhost:3000`.
