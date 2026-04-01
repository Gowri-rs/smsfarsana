const express = require('express');
const router = express.Router();
const { recordAttendance, getAttendance, deleteAttendance } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

// FIX: allow admin to record attendance too
router.post('/', protect, authorize('teacher', 'admin'), recordAttendance);
router.get('/', protect, authorize('admin', 'teacher', 'student', 'parent'), getAttendance);
// NEW: admin can delete an attendance record
router.delete('/:id', protect, authorize('admin'), deleteAttendance);

module.exports = router;