const express = require('express');
const router = express.Router();
const { getAllTeachers, getTeacherProfile, updateTeacherProfile } = require('../controllers/teacherController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('admin'), getAllTeachers);
router.get('/profile', protect, authorize('teacher'), getTeacherProfile);
router.put('/profile', protect, authorize('teacher'), updateTeacherProfile);

module.exports = router;
