const mongoose = require('mongoose');

const classSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    section: { type: String },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
    timetable: [
      {
        day: { type: String },
        period: { type: String },
        subject: { type: String },
      },
    ],
    assignments: [
      {
        title: { type: String },
        description: { type: String },
        dueDate: { type: Date },
      },
    ],
    exams: [
      {
        name: { type: String },
        date: { type: Date },
        description: { type: String },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Class = mongoose.model('Class', classSchema);

module.exports = Class;
