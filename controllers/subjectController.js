const db = require('../config/db');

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

    const [result] = await db.query(
      'INSERT INTO subjects (name, total_marks) VALUES (?, ?)',
      [name, total_marks || 100]
    );

    res.status(201).json({
      success: true,
      message: 'Subject added successfully',
      subject_id: result.insertId,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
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
    const [subjects] = await db.query('SELECT * FROM subjects ORDER BY id');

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

    const [subjects] = await db.query('SELECT * FROM subjects WHERE id = ?', [id]);

    if (subjects.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const existingSubject = subjects[0];
    const updatedName = name !== undefined ? name : existingSubject.name;
    const updatedTotalMarks = total_marks !== undefined ? total_marks : existingSubject.total_marks;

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

    await db.query(
      'UPDATE subjects SET name = ?, total_marks = ? WHERE id = ?',
      [updatedName, updatedTotalMarks, id]
    );

    res.json({
      success: true,
      message: 'Subject updated successfully',
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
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

    const [subjects] = await db.query('SELECT id FROM subjects WHERE id = ?', [id]);

    if (subjects.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    await db.query('DELETE FROM subjects WHERE id = ?', [id]);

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
