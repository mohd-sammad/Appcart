
const jwt = require('jsonwebtoken');
const User = require('./User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No authentication token provided' });
    }

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user and verify token matches the one stored in DB
    const user = await User.findOne({ _id: decoded._id, token: token });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid token or user logged out' });
    }

    // Attach user to request
    req.user = user;
    req.token = token;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};

module.exports = auth;
