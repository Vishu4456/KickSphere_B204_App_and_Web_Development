const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');

// Optional auth middleware - attaches user if token present, but doesn't block
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const jwt = require('jsonwebtoken');
      const JWT_SECRET = process.env.JWT_SECRET || 'kicksphere_jwt_secret_key_2026';
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    }
  } catch (e) {
    // Token invalid, proceed without user
  }
  next();
};

router.get('/', optionalAuth, orderController.getAllOrders);
router.get('/:id', optionalAuth, orderController.getOrderById);
router.post('/', optionalAuth, orderController.createOrder);
router.put('/:id', orderController.updateOrderStatus);

module.exports = router;
