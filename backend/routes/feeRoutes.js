const express = require('express');
const router = express.Router();
const { getFeeForStudent, addPayment, createFeeRecord, getAllFees } = require('../controllers/feeController');
const { protect, authorize } = require('../middleware/authMiddleware');

// NEW: admin can see all fees
router.get('/', protect, authorize('admin'), getAllFees);
// NEW: admin can create a fee record for a student
router.post('/', protect, authorize('admin'), createFeeRecord);
router.get('/:studentId', protect, authorize('admin', 'student', 'parent'), getFeeForStudent);
// FIX: allow admin to record payments too
router.post('/:studentId/pay', protect, authorize('student', 'parent', 'admin'), addPayment);

module.exports = router;