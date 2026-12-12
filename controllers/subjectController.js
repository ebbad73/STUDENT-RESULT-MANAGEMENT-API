const mongoose = require('mongoose');
const Subject = require('../models/Subject');
const Marks = require('../models/Marks');

const addSubject = async (req, res) => {
  try {
    const { name, total_marks } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Subject name is required',
      });
    }

    if (total_marks !== undefined && total_marks <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Total marks must be greater than zero',
      });
    }

    const subject = await Subject.create({ name, total_marks: total_marks || 100 });

    res.status(201).json({
      success: true,
      message: 'Subject added successfully',
      subject_id: subject._id,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Subject already exists',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong while adding subject',
    });
  }
};

const getAllSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ created_at: 1 });

    res.json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while fetching subjects',
    });
  }
};

const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, total_marks } = req.body;

    if (name === undefined && total_marks === undefined) {
      return res.status(400).json({
        success: false,
        message: 'At least one field must be provided to update',
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const subject = await Subject.findById(id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const updatedName = name !== undefined ? name : subject.name;
    const updatedTotalMarks = total_marks !== undefined ? total_marks : subject.total_marks;

    if (!updatedName) {
      return res.status(400).json({
        success: false,
        message: 'Subject name cannot be empty',
      });
    }

    if (updatedTotalMarks <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Total marks must be greater than zero',
      });
    }

    subject.name = updatedName;
    subject.total_marks = updatedTotalMarks;

    await subject.save();

    res.json({
      success: true,
      message: 'Subject updated successfully',
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Subject already exists',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong while updating subject',
    });
  }
};

const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const subject = await Subject.findById(id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    await Marks.deleteMany({ subject_id: id });
    await subject.deleteOne();

    res.json({
      success: true,
      message: 'Subject deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while deleting subject',
    });
  }
};

module.exports = {
  addSubject,
  getAllSubjects,
  updateSubject,
  deleteSubject,
};
