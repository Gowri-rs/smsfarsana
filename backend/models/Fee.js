const mongoose = require('mongoose');

const feeSchema = mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    amountDue: { type: Number, required: true },
    amountPaid: { type: Number, default: 0 },
    dueDate: { type: Date },
    payments: [
      {
        amount: { type: Number },
        method: { type: String },
        date: { type: Date, default: Date.now },
        reference: { type: String },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Fee = mongoose.model('Fee', feeSchema);

module.exports = Fee;
