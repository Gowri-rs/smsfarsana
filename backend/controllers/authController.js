const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const {
    name, email, password, role,
    rollNumber, class: className, section,
    course, phone, dateOfBirth, gender, address, guardian,
  } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({ name, email, password, role: role || 'student' });

  if (user) {
    if (user.role === 'student') {
      await Student.create({
        user: user._id,
        rollNumber: rollNumber || `R-${Date.now()}`,
        class: className || 'Unassigned',
        section, course, phone,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        gender, address, guardian: guardian || {},
      });
    }
    if (user.role === 'teacher') {
      await Teacher.create({ user: user._id, subjects: [], classes: [] });
    }

    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, token: generateToken(user._id, user.role),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Authenticate user & get token  — FIXED: validates password
// @route   POST /api/auth/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({
    _id: user._id, name: user.name, email: user.email,
    role: user.role, token: generateToken(user._id, user.role),
  });
});

// @desc    Get logged in user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  res.json({
    _id: req.user._id, name: req.user.name,
    email: req.user.email, role: req.user.role,
  });
});

module.exports = { registerUser, authUser, getUserProfile };
