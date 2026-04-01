const express = require('express');
const router = express.Router();
const { addMark, getMarks } = require('../controllers/marksController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('teacher'), addMark);
router.get('/', protect, authorize('admin', 'teacher', 'student', 'parent'), getMarks);

module.exports = router;
