const express = require('express');
const User = require('../models/User'); // Import the User model
const auth = require('../middleware/auth'); // Import the auth middleware
const router = express.Router();

// GET /users - Get all registered users (except the currently logged-in one)
// The 'auth' middleware protects this route. Only authenticated users can access it.
router.get('/', auth, async (req, res) => {
  try {
    // Fetch all users from the database, excluding the password field and the current user
    const users = await User.find({ _id: { $ne: req.userId } }).select('-password');
    res.json(users); // Send the list of users as a JSON response
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

module.exports = router; // Export the router