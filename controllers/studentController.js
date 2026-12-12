const mongoose = require('mongoose');
const Student = require('../models/Student');
const Marks = require('../models/Marks');

const addStudent = async (req, res) => {
  try {
    const { roll_no, name, email } = req.body;

    if (!roll_no || !name) {
      return res.status(400).json({
        success: false,
        message: 'Roll number and name are required',
      });
    }

    const student = await Student.create({ roll_no, name, email: email || undefined });

    res.status(201).json({
      success: true,
      message: 'Student added successfully',
      student_id: student._id,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Student with this roll number or email already exists',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong while adding student',
    });
  }
};

const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ created_at: 1 });

    res.json({
      success: true,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while fetching students',
    });
  }
};

const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while fetching student',
    });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { roll_no, name, email } = req.body;

    if (roll_no === undefined && name === undefined && email === undefined) {
      return res.status(400).json({
        success: false,
        message: 'At least one field must be provided to update',
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const updatedRollNo = roll_no !== undefined ? roll_no : student.roll_no;
    const updatedName = name !== undefined ? name : student.name;
    const updatedEmail = email !== undefined ? email : student.email;

    if (!updatedRollNo || !updatedName) {
      return res.status(400).json({
        success: false,
        message: 'Roll number and name cannot be empty',
      });
    }

    student.roll_no = updatedRollNo;
    student.name = updatedName;
    student.email = updatedEmail || undefined;

    await student.save();

    res.json({
      success: true,
      message: 'Student updated successfully',
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Student with this roll number or email already exists',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong while updating student',
    });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    await Marks.deleteMany({ student_id: id });
    await student.deleteOne();

    res.json({
      success: true,
      message: 'Student deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while deleting student',
    });
  }
};

module.exports = {
  addStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
