const asyncHandler = require('express-async-handler');
const Fee = require('../models/Fee');

// @desc    Get or create fee record for student
// @route   GET /api/fees/:studentId
// @access  Admin/Student/Parent
const getFeeForStudent = asyncHandler(async (req, res) => {
  const fee = await Fee.findOne({ student: req.params.studentId });

  if (!fee) {
    res.status(404);
    throw new Error('Fee record not found');
  }

  res.json(fee);
});

// @desc    Add a payment to a student's fee record
// @route   POST /api/fees/:studentId/pay
// @access  Student/Parent
const addPayment = asyncHandler(async (req, res) => {
  const { amount, method, reference } = req.body;
  const fee = await Fee.findOne({ student: req.params.studentId });

  if (!fee) {
    res.status(404);
    throw new Error('Fee record not found');
  }

  fee.payments.push({ amount, method, reference });
  fee.amountPaid += Number(amount);
  await fee.save();

  res.json(fee);
});

module.exports = { getFeeForStudent, addPayment };
