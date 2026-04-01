const asyncHandler = require('express-async-handler');
const Class = require('../models/Class');

const createClass = asyncHandler(async (req, res) => {
  const { name, section, teacher, timetable, assignments, exams } = req.body;
  const classItem = await Class.create({ name, section, teacher, timetable, assignments, exams });
  res.status(201).json(classItem);
});

const getClasses = asyncHandler(async (req, res) => {
  const classes = await Class.find().populate('teacher', 'user');
  res.json(classes);
});

const updateClass = asyncHandler(async (req, res) => {
  const classItem = await Class.findById(req.params.id);
  if (!classItem) { res.status(404); throw new Error('Class not found'); }
  const { name, section, timetable, assignments, exams } = req.body;
  if (name) classItem.name = name;
  if (section) classItem.section = section;
  if (timetable) classItem.timetable = timetable;
  if (assignments) classItem.assignments = assignments;
  if (exams) classItem.exams = exams;
  const updated = await classItem.save();
  res.json(updated);
});

const deleteClass = asyncHandler(async (req, res) => {
  const classItem = await Class.findByIdAndDelete(req.params.id);
  if (!classItem) { res.status(404); throw new Error('Class not found'); }
  res.json({ message: 'Class removed' });
});

module.exports = { createClass, getClasses, updateClass, deleteClass };
