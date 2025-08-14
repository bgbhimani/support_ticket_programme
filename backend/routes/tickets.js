// routes/tickets.js
const express = require('express');
const router = express.Router();
const {
  createTicket,
  getTickets,
  getTicket,
  updateTicket,
  addComment,
  getDashboardStats,
} = require('../controllers/ticketController');

const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   POST /api/tickets
// @desc    Create a new ticket
// @access  Private (Reporter)
router.post('/', protect, createTicket);

// @route   GET /api/tickets
// @desc    Get all tickets for the user (or all tickets if admin)
// @access  Private
router.get('/', protect, getTickets);

// @route   GET /api/tickets/stats
// @desc    Get dashboard statistics
// @access  Private (Admin Only)
router.get('/stats', protect, adminOnly, getDashboardStats);

// @route   GET /api/tickets/:id
// @desc    Get a single ticket by ID
// @access  Private
router.get('/:id', protect, getTicket);

// @route   PATCH /api/tickets/:id
// @desc    Update a ticket (status or assignment)
// @access  Private (Admin Only)
router.patch('/:id', protect, adminOnly, updateTicket);

// @route   POST /api/tickets/:id/comments
// @desc    Add comment to a ticket
// @access  Private
router.post('/:id/comments', protect, addComment);

module.exports = router;