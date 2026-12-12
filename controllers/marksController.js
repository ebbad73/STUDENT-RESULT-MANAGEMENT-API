const mongoose = require('mongoose');
const Marks = require('../models/Marks');
const Student = require('../models/Student');
const Subject = require('../models/Subject');

const addMarks = async (req, res) => {
  try {
    const { student_id, subject_id, obtained_marks } = req.body;

    if (!student_id || !subject_id || obtained_marks === undefined) {
      return res.status(400).json({
        success: false,
        message: 'student_id, subject_id and obtained_marks are required',
      });
    }

    if (obtained_marks < 0) {
      return res.status(400).json({
        success: false,
        message: 'Obtained marks cannot be negative',
      });
    }

    if (!mongoose.isValidObjectId(student_id)) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const student = await Student.findById(student_id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    if (!mongoose.isValidObjectId(subject_id)) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const subject = await Subject.findById(subject_id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    if (obtained_marks > subject.total_marks) {
      return res.status(400).json({
        success: false,
        message: `Obtained marks cannot be greater than ${subject.total_marks}`,
      });
    }

    const marks = await Marks.create({ student_id, subject_id, obtained_marks });

    res.status(201).json({
      success: true,
      message: 'Marks added successfully',
      marks_id: marks._id,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Marks for this student and subject already exist',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong while adding marks',
    });
  }
};

const getAllMarks = async (req, res) => {
  try {
    const marksData = await Marks.find().sort({ created_at: 1 });

    res.json({
      success: true,
      data: marksData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while fetching marks',
    });
  }
};

const updateMarks = async (req, res) => {
  try {
    const { id } = req.params;
    const { student_id, subject_id, obtained_marks } = req.body;

    if (student_id === undefined && subject_id === undefined && obtained_marks === undefined) {
      return res.status(400).json({
        success: false,
        message: 'At least one field must be provided to update',
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Marks record not found',
      });
    }

    const existingMark = await Marks.findById(id);

    if (!existingMark) {
      return res.status(404).json({
        success: false,
        message: 'Marks record not found',
      });
    }

    const updatedStudentId = student_id !== undefined ? student_id : existingMark.student_id;
    const updatedSubjectId = subject_id !== undefined ? subject_id : existingMark.subject_id;
    const updatedObtainedMarks = obtained_marks !== undefined ? obtained_marks : existingMark.obtained_marks;

    if (updatedObtainedMarks < 0) {
      return res.status(400).json({
        success: false,
        message: 'Obtained marks cannot be negative',
      });
    }

    if (!mongoose.isValidObjectId(updatedStudentId)) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const student = await Student.findById(updatedStudentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    if (!mongoose.isValidObjectId(updatedSubjectId)) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const subject = await Subject.findById(updatedSubjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    if (updatedObtainedMarks > subject.total_marks) {
      return res.status(400).json({
        success: false,
        message: `Obtained marks cannot be greater than ${subject.total_marks}`,
      });
    }

    const duplicate = await Marks.findOne({
      student_id: updatedStudentId,
      subject_id: updatedSubjectId,
      _id: { $ne: id },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'Marks for this student and subject already exist',
      });
    }

    existingMark.student_id = updatedStudentId;
    existingMark.subject_id = updatedSubjectId;
    existingMark.obtained_marks = updatedObtainedMarks;

    await existingMark.save();

    res.json({
      success: true,
      message: 'Marks updated successfully',
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Marks for this student and subject already exist',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong while updating marks',
    });
  }
};

const deleteMarks = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Marks record not found',
      });
    }

    const marks = await Marks.findById(id);

    if (!marks) {
      return res.status(404).json({
        success: false,
        message: 'Marks record not found',
      });
    }

    await marks.deleteOne();

    res.json({
      success: true,
      message: 'Marks deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while deleting marks',
    });
  }
};

module.exports = {
  addMarks,
  getAllMarks,
  updateMarks,
  deleteMarks,
};
