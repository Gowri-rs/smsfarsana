const asyncHandler = require('express-async-handler');
const Teacher = require('../models/Teacher');
const User = require('../models/User');

const getAllTeachers = asyncHandler(async (req, res) => {
  const teachers = await Teacher.find().populate('user', 'name email role');
  res.json(teachers);
});

const getTeacherProfile = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id }).populate('user', 'name email role');
  if (!teacher) { res.status(404); throw new Error('Teacher profile not found'); }
  res.json(teacher);
});

const updateTeacherProfile = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) { res.status(404); throw new Error('Teacher profile not found'); }
  const { bio, subjects, classes, schedule } = req.body;
  if (bio !== undefined) teacher.bio = bio;
  if (subjects) teacher.subjects = subjects;
  if (classes) teacher.classes = classes;
  if (schedule) teacher.schedule = schedule;
  const updated = await teacher.save();
  res.json(updated);
});

module.exports = { getAllTeachers, getTeacherProfile, updateTeacherProfile };
