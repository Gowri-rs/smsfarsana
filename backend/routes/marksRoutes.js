const express = require('express');
const router = express.Router();
const { addMark, getMarks, deleteMark } = require('../controllers/marksController');
const { protect, authorize } = require('../middleware/authMiddleware');

// FIX: allow admin to add marks too
router.post('/', protect, authorize('teacher', 'admin'), addMark);
router.get('/', protect, authorize('admin', 'teacher', 'student', 'parent'), getMarks);
// NEW: admin can delete a mark
router.delete('/:id', protect, authorize('admin'), deleteMark);

module.exports = router;