const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    roll_no: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Student', studentSchema);
