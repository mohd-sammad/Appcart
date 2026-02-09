
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./User');

const auth = require('./auth');

// POST /users - Create a new user
router.post('/', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      username,
      password: hashedPassword
    });

    await user.save();

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        username: user.username,
        created_at: user.created_at
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Error creating user', details: err.message });
  }
});

// GET /users - List all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password -token');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching users', details: err.message });
  }
});

// POST /users/login - Login with single-device enforcement
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ error: 'Invalid username/password' });
    }

    // Check if user is already logged in on another device
    if (user.token) {
      return res.status(403).json({ 
        error: 'You cannot login on another device.',
        message: 'User is already logged in on another device. Please logout first.' 
      });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid username/password' });
    }

    // Generate token
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET);

    // Save token to DB to lock the session
    user.token = token;
    await user.save();

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Error during login', details: err.message });
  }
});

// POST /users/logout - Logout and clear token
router.post('/logout', auth, async (req, res) => {
  try {
    // Clear the token in the DB to allow future logins
    req.user.token = null;
    await req.user.save();
    
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Error during logout', details: err.message });
  }
});

module.exports = router;
