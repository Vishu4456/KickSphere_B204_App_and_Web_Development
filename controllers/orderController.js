const Order = require('../models/Order');

// Create a new order
exports.createOrder = async (req, res) => {
  try {
    const { products, totalAmount, customerName, customerEmail, shippingAddress, paypalOrderId, paypalPayerId, paymentStatus } = req.body;

    const order = new Order({
      user: req.user ? req.user.id : undefined,
      products,
      totalAmount,
      customerName,
      customerEmail,
      shippingAddress,
      paypalOrderId,
      paypalPayerId,
      paymentStatus: paymentStatus || 'pending'
    });

    const savedOrder = await order.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(400).json({ message: 'Error creating order', error: error.message });
  }
};

// Get all orders (optionally filtered by user)
exports.getAllOrders = async (req, res) => {
  try {
    let query = {};
    // If user is authenticated, only show their orders
    if (req.user && req.user.id) {
      query.user = req.user.id;
    }
    const orders = await Order.find(query)
      .populate('products.product', 'name image price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single order
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('products.product', 'name image price');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    // If user is authenticated, verify ownership
    if (req.user && req.user.id && order.user && order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const updateData = {};
    if (orderStatus) updateData.orderStatus = orderStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: 'Update error', error: error.message });
  }
};
