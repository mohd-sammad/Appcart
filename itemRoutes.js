const express = require('express');
const router = express.Router();
const Item = require('./Item');

// POST /items - Create a new item
router.post('/', async (req, res) => {
  try {
    const { name, price, description } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const item = new Item({
      name,
      price,
      description: description || ''
    });

    await item.save();

    res.status(201).json({
      message: 'Item created successfully',
      item
    });
  } catch (err) {
    res.status(500).json({ error: 'Error creating item', details: err.message });
  }
});

// GET /items - List all items
router.get('/', async (req, res) => {
  try {
    const items = await Item.find({ status: 'active' });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching items', details: err.message });
  }
});

module.exports = router;
