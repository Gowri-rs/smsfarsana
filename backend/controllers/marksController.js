const asyncHandler = require('express-async-handler');
const Mark = require('../models/Mark');

const addMark = asyncHandler(async (req, res) => {
  const { student, subject, score, total, term, date } = req.body;
  const mark = await Mark.create({ student, subject, score, total, term, date });
  res.status(201).json(mark);
});

const getMarks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.student) filter.student = req.query.student;
  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.term) filter.term = req.query.term;
  const marks = await Mark.find(filter).populate('student', 'rollNumber class');
  res.json(marks);
});

// NEW
const deleteMark = asyncHandler(async (req, res) => {
  const mark = await Mark.findById(req.params.id);
  if (!mark) { res.status(404); throw new Error('Mark not found'); }
  await Mark.findByIdAndDelete(req.params.id);
  res.json({ message: 'Mark deleted' });
});

module.exports = { addMark, getMarks, deleteMark };