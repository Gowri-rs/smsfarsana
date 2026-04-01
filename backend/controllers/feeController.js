const asyncHandler = require('express-async-handler');
const Fee = require('../models/Fee');
const Student = require('../models/Student');

const getAllFees = asyncHandler(async (req, res) => {
  const fees = await Fee.find().populate({ path: 'student', populate: { path: 'user', select: 'name email' } });
  res.json(fees);
});

const createFeeRecord = asyncHandler(async (req, res) => {
  const { studentId, amountDue, dueDate, description } = req.body;
  const student = await Student.findById(studentId);
  if (!student) { res.status(404); throw new Error('Student not found'); }
  const existing = await Fee.findOne({ student: studentId });
  if (existing) { res.status(400); throw new Error('Fee record already exists for this student'); }
  const fee = await Fee.create({ student: studentId, amountDue, amountPaid: 0, dueDate, description, payments: [] });
  res.status(201).json(fee);
});

const getFeeForStudent = asyncHandler(async (req, res) => {
  const fee = await Fee.findOne({ student: req.params.studentId });
  if (!fee) { res.status(404); throw new Error('Fee record not found'); }
  res.json(fee);
});

const addPayment = asyncHandler(async (req, res) => {
  const { amount, method, reference } = req.body;
  const fee = await Fee.findOne({ student: req.params.studentId });
  if (!fee) { res.status(404); throw new Error('Fee record not found'); }
  fee.payments.push({ amount, method, reference });
  fee.amountPaid += Number(amount);
  await fee.save();
  res.json(fee);
});

module.exports = { getFeeForStudent, addPayment, createFeeRecord, getAllFees };