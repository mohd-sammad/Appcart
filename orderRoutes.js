const express = require('express');
const router = express.Router();
const Order = require('./Order');
const Cart = require('./Cart');
const auth = require('./auth');

// POST /orders - Convert cart to order (protected)
router.post('/', auth, async (req, res) => {
  try {
    // Find user's active cart
    const cart = await Cart.findOne({ 
      user_id: req.user._id, 
      status: 'active' 
    }).populate('items.item_id');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty or not found' });
    }

    // Calculate total amount
    let totalAmount = 0;
    cart.items.forEach(item => {
      if (item.item_id && item.item_id.price) {
        totalAmount += item.item_id.price * item.quantity;
      }
    });

    // Create order
    const order = new Order({
      cart_id: cart._id,
      user_id: req.user._id,
      items: cart.items.map(item => ({
        item_id: item.item_id._id,
        quantity: item.quantity
      })),
      total_amount: totalAmount
    });

    await order.save();

    // Mark cart as ordered
    cart.status = 'ordered';
    await cart.save();

    // Clear user's cart_id reference
    req.user.cart_id = null;
    await req.user.save();

    res.status(201).json({
      message: 'Order placed successfully',
      order: {
        id: order._id,
        cart_id: order.cart_id,
        total_amount: order.total_amount,
        items: order.items,
        created_at: order.created_at
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Error creating order', details: err.message });
  }
});

// GET /orders - List user's orders (protected)
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.user._id })
      .populate('items.item_id')
      .sort({ created_at: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching orders', details: err.message });
  }
});

// GET /orders/all - List all orders (admin endpoint)
router.get('/all', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user_id items.item_id')
      .sort({ created_at: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching orders', details: err.message });
  }
});

module.exports = router;