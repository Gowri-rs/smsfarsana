const express = require('express');
const router = express.Router();
const {
  recordAttendance,
  getAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('teacher'), recordAttendance);
router.get('/', protect, authorize('admin', 'teacher', 'student', 'parent'), getAttendance);

module.exports = router;
