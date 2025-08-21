const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    // 1. Get the token from the Authorization header
    const token = req.header('Authorization')?.replace('Bearer ', '');

    // 2. Check if token exists
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    // 3. Verify the token using your JWT secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Find the user by the ID embedded in the token
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'Token is not valid.' });
    }

    // 5. Attach the user's ID to the request object for use in the next middleware/route
    req.userId = user._id;
    next(); // Proceed to the next function (the route handler)
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Token is not valid.' });
  }
};

module.exports = auth;