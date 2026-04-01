const asyncHandler = require('express-async-handler');
const Attendance = require('../models/Attendance');

// @desc    Record attendance for a student
// @route   POST /api/attendance
// @access  Teacher
const recordAttendance = asyncHandler(async (req, res) => {
  const { student, date, status, remarks } = req.body;

  const attendance = await Attendance.create({
    student,
    date,
    status,
    remarks,
  });

  res.status(201).json(attendance);
});

// @desc    Get attendance by student or date range
// @route   GET /api/attendance
// @access  Teacher/Parent/Student
const getAttendance = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.student) filter.student = req.query.student;
  if (req.query.startDate && req.query.endDate) {
    filter.date = {
      $gte: new Date(req.query.startDate),
      $lte: new Date(req.query.endDate),
    };
  }

  const attendance = await Attendance.find(filter).populate('student', 'rollNumber class');
  res.json(attendance);
});

module.exports = { recordAttendance, getAttendance };
