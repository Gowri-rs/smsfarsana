const express = require('express');
const router = express.Router();
const {
  createStudent, getStudents, getStudentById,
  getMyStudentProfile, updateMyStudentProfile,
  updateStudent, deleteStudent,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('admin'), createStudent)
  .get(protect, authorize('admin', 'teacher'), getStudents);

router.route('/me')
  .get(protect, authorize('student'), getMyStudentProfile)
  .put(protect, authorize('student'), updateMyStudentProfile);

router.route('/:id')
  .get(protect, authorize('admin', 'teacher', 'student'), getStudentById)
  .put(protect, authorize('admin'), updateStudent)
  .delete(protect, authorize('admin'), deleteStudent);

module.exports = router;
