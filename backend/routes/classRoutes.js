const express = require('express');
const router = express.Router();
const {
  createClass,
  getClasses,
  updateClass,
  deleteClass,
} = require('../controllers/classController');
const { protect, authorize } = require('../middleware/authMiddleware');

router
  .route('/')
  .post(protect, authorize('admin'), createClass)
  .get(protect, authorize('admin', 'teacher'), getClasses);

router
  .route('/:id')
  .put(protect, authorize('admin'), updateClass)
  .delete(protect, authorize('admin'), deleteClass);

module.exports = router;
