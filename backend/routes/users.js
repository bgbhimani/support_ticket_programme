// routes/users.js
const express = require('express');
const router = express.Router();
const { getAdmins } = require('../controllers/userController'); // Create this controller next
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/users/admins
// @desc    Get all admin users
// @access  Private
router.get('/admins', protect, getAdmins);

module.exports = router;