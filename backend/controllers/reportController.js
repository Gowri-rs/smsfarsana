const asyncHandler = require('express-async-handler');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const Fee = require('../models/Fee');

// @desc    Get basic attendance report for a student
// @route   GET /api/reports/attendance
// @access  Admin/Teacher/Parent/Student
const attendanceReport = asyncHandler(async (req, res) => {
  const { studentId, startDate, endDate } = req.query;
  const filter = {};
  if (studentId) filter.student = studentId;
  if (startDate && endDate) {
    filter.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  }

  const records = await Attendance.find(filter);
  res.json({ count: records.length, records });
});

// @desc    Get marks report for a student
// @route   GET /api/reports/marks
// @access  Admin/Teacher/Parent/Student
const marksReport = asyncHandler(async (req, res) => {
  const { studentId, term } = req.query;
  const filter = {};
  if (studentId) filter.student = studentId;
  if (term) filter.term = term;

  const records = await Mark.find(filter);
  res.json({ count: records.length, records });
});

// @desc    Get fee report for a student
// @route   GET /api/reports/fees
// @access  Admin/Teacher/Parent/Student
const feeReport = asyncHandler(async (req, res) => {
  const { studentId } = req.query;
  const filter = {};
  if (studentId) filter.student = studentId;

  const records = await Fee.find(filter);
  res.json({ count: records.length, records });
});

module.exports = { attendanceReport, marksReport, feeReport };
