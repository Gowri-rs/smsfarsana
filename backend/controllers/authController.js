const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const generateToken = require('../utils/generateToken');

const registerUser = asyncHandler(async (req, res) => {
  const {
    name, email, password, role,
    rollNumber, class: className, section,
    course, phone, dateOfBirth, gender, address, guardian,
  } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) { res.status(400); throw new Error('User already exists'); }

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

const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) { res.status(400); throw new Error('Please provide email and password'); }
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) { res.status(401); throw new Error('Invalid email or password'); }
  res.json({
    _id: user._id, name: user.name, email: user.email,
    role: user.role, token: generateToken(user._id, user.role),
  });
});

const getUserProfile = asyncHandler(async (req, res) => {
  res.json({
    _id: req.user._id, name: req.user.name,
    email: req.user.email, role: req.user.role,
  });
});

// NEW
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) { res.status(404); throw new Error('User not found'); }

  if (req.body.name) user.name = req.body.name;
  if (req.body.email) user.email = req.body.email;
  if (req.body.password) user.password = req.body.password; // model hashes on save

  const updated = await user.save();
  res.json({
    _id: updated._id, name: updated.name,
    email: updated.email, role: updated.role,
    token: generateToken(updated._id, updated.role),
  });
});

module.exports = { registerUser, authUser, getUserProfile, updateUserProfile };