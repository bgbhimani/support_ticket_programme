// controllers/ticketController.js
const Ticket = require('../models/Ticket');
const User = require('../models/User');

// Create a new ticket
exports.createTicket = async (req, res) => {
  const { subject, description, priority } = req.body;

  try {
    const ticket = new Ticket({
      subject,
      description,
      priority: priority || 'medium',
      reporter: req.user.id, // from 'protect' middleware
    });

    await ticket.save();
    await ticket.populate('reporter', 'name');
    res.status(201).json(ticket);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get tickets
exports.getTickets = async (req, res) => {
  try {
    let tickets;
    // If user is an Admin, fetch all tickets. Otherwise, fetch only their own.
    if (req.user.role === 'Admin') {
      tickets = await Ticket.find()
        .populate('reporter', 'name email')
        .populate('assignedAdmin', 'name email')
        .populate('comments.author', 'name')
        .sort({ createdAt: -1 });
    } else {
      tickets = await Ticket.find({ reporter: req.user.id })
        .populate('reporter', 'name email')
        .populate('assignedAdmin', 'name email')
        .populate('comments.author', 'name')
        .sort({ createdAt: -1 });
    }
    res.json(tickets);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get a single ticket by ID
exports.getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('reporter', 'name email')
      .populate('assignedAdmin', 'name email')
      .populate('comments.author', 'name');

    if (!ticket) {
      return res.status(404).json({ msg: 'Ticket not found' });
    }

    // Ensure reporter can only view their own ticket, but admin can view any
    if (req.user.role !== 'Admin' && ticket.reporter._id.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    res.json(ticket);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Update a ticket
exports.updateTicket = async (req, res) => {
  const { status, assignedAdmin, priority } = req.body;

  try {
    let ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ msg: 'Ticket not found' });
    }

    // Build ticket object
    const ticketFields = {};
    if (status) ticketFields.status = status;
    if (assignedAdmin) ticketFields.assignedAdmin = assignedAdmin;
    if (priority) ticketFields.priority = priority;

    ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { $set: ticketFields },
      { new: true }
    )
      .populate('reporter', 'name email')
      .populate('assignedAdmin', 'name email')
      .populate('comments.author', 'name');

    res.json(ticket);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Add comment to ticket
exports.addComment = async (req, res) => {
  const { message } = req.body;

  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ msg: 'Ticket not found' });
    }

    // Check if ticket is closed
    if (ticket.status === 'closed') {
      return res.status(400).json({ msg: 'Cannot add comments to closed tickets' });
    }

    // Check if user has access to this ticket
    if (req.user.role !== 'Admin' && ticket.reporter.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    const newComment = {
      author: req.user.id,
      message,
    };

    ticket.comments.push(newComment);
    await ticket.save();

    await ticket.populate('comments.author', 'name');
    res.json(ticket.comments[ticket.comments.length - 1]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get dashboard analytics (Admin only)
exports.getDashboardStats = async (req, res) => {
  try {
    const totalTickets = await Ticket.countDocuments();
    const openTickets = await Ticket.countDocuments({ status: 'open' });
    const inProgressTickets = await Ticket.countDocuments({ status: 'in-progress' });
    const closedTickets = await Ticket.countDocuments({ status: 'closed' });

    // Tickets by priority
    const highPriority = await Ticket.countDocuments({ priority: 'high' });
    const urgentPriority = await Ticket.countDocuments({ priority: 'urgent' });
    const mediumPriority = await Ticket.countDocuments({ priority: 'medium' });
    const lowPriority = await Ticket.countDocuments({ priority: 'low' });

    // Recent tickets (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentTickets = await Ticket.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Tickets solved this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const ticketsSolvedThisMonth = await Ticket.countDocuments({
      status: 'closed',
      updatedAt: { $gte: startOfMonth }
    });

    // Daily ticket creation for last 7 days
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const count = await Ticket.countDocuments({
        createdAt: { $gte: date, $lt: nextDate }
      });
      
      last7Days.push({
        date: date.toISOString().split('T')[0],
        count
      });
    }

    res.json({
      totalTickets,
      openTickets,
      inProgressTickets,
      closedTickets,
      priorityStats: {
        high: highPriority,
        urgent: urgentPriority,
        medium: mediumPriority,
        low: lowPriority
      },
      recentTickets,
      ticketsSolvedThisMonth,
      dailyCreation: last7Days
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};