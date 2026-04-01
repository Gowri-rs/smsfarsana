const asyncHandler = require('express-async-handler');
const Attendance = require('../models/Attendance');

const recordAttendance = asyncHandler(async (req, res) => {
  const { student, date, status, remarks } = req.body;
  const attendance = await Attendance.create({ student, date, status, remarks });
  res.status(201).json(attendance);
});

const getAttendance = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.student) filter.student = req.query.student;
  if (req.query.startDate && req.query.endDate) {
    filter.date = { $gte: new Date(req.query.startDate), $lte: new Date(req.query.endDate) };
  }
  const attendance = await Attendance.find(filter).populate('student', 'rollNumber class');
  res.json(attendance);
});

// NEW
const deleteAttendance = asyncHandler(async (req, res) => {
  const record = await Attendance.findById(req.params.id);
  if (!record) { res.status(404); throw new Error('Record not found'); }
  await Attendance.findByIdAndDelete(req.params.id);
  res.json({ message: 'Attendance record deleted' });
});

module.exports = { recordAttendance, getAttendance, deleteAttendance };