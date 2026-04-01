const mongoose = require('mongoose');

const markSchema = mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    subject: { type: String, required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    term: { type: String },
    date: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

const Mark = mongoose.model('Mark', markSchema);

module.exports = Mark;
