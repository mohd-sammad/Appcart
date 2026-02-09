require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./database');


const userRoutes = require('./userRoutes');
const itemRoutes = require('./itemRoutes');
const cartRoutes = require('./cartRoutes');
const orderRoutes = require('./orderRoutes');


const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/carts', cartRoutes);
app.use('/api/orders', orderRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Shopping Cart API',
    version: '1.0.0',
    endpoints: {
      users: '/api/users',
      items: '/api/items',
      carts: '/api/carts',
      orders: '/api/orders'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});