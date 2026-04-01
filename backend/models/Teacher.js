const mongoose = require('mongoose');

const teacherSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subjects: [{ type: String }],
    classes: [{ type: String }],
    schedule: [
      {
        day: { type: String },
        start: { type: String },
        end: { type: String },
        className: { type: String },
      },
    ],
    bio: { type: String },
  },
  {
    timestamps: true,
  }
);

const Teacher = mongoose.model('Teacher', teacherSchema);

module.exports = Teacher;
