const express = require('express');
const router = express.Router();
const { getFeeForStudent, addPayment } = require('../controllers/feeController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/:studentId', protect, authorize('admin', 'student', 'parent'), getFeeForStudent);
router.post('/:studentId/pay', protect, authorize('student', 'parent'), addPayment);

module.exports = router;
