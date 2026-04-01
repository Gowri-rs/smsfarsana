const mongoose = require('mongoose');

const studentSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rollNumber: { type: String, required: true, unique: true },
    class: { type: String, required: true },
    section: { type: String },
    course: { type: String },
    phone: { type: String },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    address: { type: String },
    guardian: {
      name: { type: String },
      relation: { type: String },
      phone: { type: String },
      email: { type: String },
    },
    academic: {
      currentGrade: { type: String },
      enrolledDate: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
