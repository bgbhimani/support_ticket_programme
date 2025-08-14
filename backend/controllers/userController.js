// controllers/userController.js
const User = require('../models/User');

// Get all users with the 'Admin' role
exports.getAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: 'Admin' }).select('-password');
    res.json(admins);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};