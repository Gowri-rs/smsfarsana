const asyncHandler = require('express-async-handler');
const Mark = require('../models/Mark');

// @desc    Add marks for a student
// @route   POST /api/marks
// @access  Teacher
const addMark = asyncHandler(async (req, res) => {
  const { student, subject, score, total, term, date } = req.body;

  const mark = await Mark.create({
    student,
    subject,
    score,
    total,
    term,
    date,
  });

  res.status(201).json(mark);
});

// @desc    Get marks for a student
// @route   GET /api/marks
// @access  Teacher/Student/Parent
const getMarks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.student) filter.student = req.query.student;
  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.term) filter.term = req.query.term;

  const marks = await Mark.find(filter).populate('student', 'rollNumber class');
  res.json(marks);
});

module.exports = { addMark, getMarks };
