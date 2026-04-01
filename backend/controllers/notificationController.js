const asyncHandler = require('express-async-handler');
const Notification = require('../models/Notification');

// @desc    Create a notification
// @route   POST /api/notifications
// @access  Admin/Teacher
const createNotification = asyncHandler(async (req, res) => {
  const { title, message, role, recipients } = req.body;

  const notification = await Notification.create({
    title,
    message,
    role: role || 'all',
    recipients: recipients || [],
  });

  res.status(201).json(notification);
});

// @desc    Get notifications for a user
// @route   GET /api/notifications
// @access  Authenticated
const getNotifications = asyncHandler(async (req, res) => {
  const role = req.user.role;
  const notifications = await Notification.find({
    $or: [{ role }, { role: 'all' }, { recipients: req.user._id }],
  }).sort({ createdAt: -1 });

  res.json(notifications);
});

module.exports = { createNotification, getNotifications };
