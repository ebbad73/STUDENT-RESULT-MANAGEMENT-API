const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema(
  {
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    subject_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    obtained_marks: {
      type: Number,
      required: true,
      min: [0, 'Obtained marks cannot be negative'],
    },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

marksSchema.index({ student_id: 1, subject_id: 1 }, { unique: true });

module.exports = mongoose.model('Marks', marksSchema);
