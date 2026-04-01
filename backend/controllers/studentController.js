const asyncHandler = require('express-async-handler');
const Student = require('../models/Student');
const User = require('../models/User');

const createStudent = asyncHandler(async (req, res) => {
  const { name, email, password, role, rollNumber, class: className, section,
    course, phone, dateOfBirth, gender, address, guardian } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) { res.status(400); throw new Error('Email is already registered'); }

  const user = await User.create({ name, email, password, role: role || 'student' });
  const student = await Student.create({
    user: user._id,
    rollNumber: rollNumber || `R-${Date.now()}`,
    class: className || 'Unassigned',
    section, course, phone,
    dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
    gender, address, guardian: guardian || {},
  });
  res.status(201).json({ student, user });
});

const getStudents = asyncHandler(async (req, res) => {
  const students = await Student.find().populate('user', 'name email role');
  res.json(students);
});

const getMyStudentProfile = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id }).populate('user', 'name email role');
  if (!student) { res.status(404); throw new Error('Student profile not found'); }
  res.json(student);
});

const updateMyStudentProfile = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) { res.status(404); throw new Error('Student profile not found'); }

  const { name, email, rollNumber, class: className, section, course,
    phone, dateOfBirth, gender, address, guardian } = req.body;

  if (name || email) {
    const user = await User.findById(student.user);
    if (user) {
      if (name) user.name = name;
      if (email) user.email = email;
      await user.save();
    }
  }
  if (rollNumber) student.rollNumber = rollNumber;
  if (className) student.class = className;
  if (section) student.section = section;
  if (course) student.course = course;
  if (phone) student.phone = phone;
  if (dateOfBirth) student.dateOfBirth = new Date(dateOfBirth);
  if (gender) student.gender = gender;
  if (address) student.address = address;
  if (guardian) student.guardian = guardian;

  const updated = await student.save();
  const populated = await Student.findById(updated._id).populate('user', 'name email role');
  res.json(populated);
});

const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id).populate('user', 'name email role');
  if (!student) { res.status(404); throw new Error('Student not found'); }
  if (req.user.role === 'student' && student.user._id.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Forbidden');
  }
  res.json(student);
});

const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) { res.status(404); throw new Error('Student not found'); }

  const { name, email, rollNumber, class: className, section, address } = req.body;
  if (name || email) {
    const user = await User.findById(student.user);
    if (name) user.name = name;
    if (email) user.email = email;
    await user.save();
  }
  if (rollNumber) student.rollNumber = rollNumber;
  if (className) student.class = className;
  if (section) student.section = section;
  if (address) student.address = address;

  const updated = await student.save();
  res.json(updated);
});

const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) { res.status(404); throw new Error('Student not found'); }
  await User.findByIdAndDelete(student.user);
  await Student.findByIdAndDelete(student._id);
  res.json({ message: 'Student removed' });
});

module.exports = {
  createStudent, getStudents, getStudentById,
  getMyStudentProfile, updateMyStudentProfile,
  updateStudent, deleteStudent,
};
