const express = require('express');
const router = express.Router();
const {
  attendanceReport,
  marksReport,
  feeReport,
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/attendance', protect, authorize('admin', 'teacher', 'student', 'parent'), attendanceReport);
router.get('/marks', protect, authorize('admin', 'teacher', 'student', 'parent'), marksReport);
router.get('/fees', protect, authorize('admin', 'teacher', 'student', 'parent'), feeReport);

module.exports = router;
