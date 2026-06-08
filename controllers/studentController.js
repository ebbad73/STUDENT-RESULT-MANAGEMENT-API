const db = require('../config/db');

const addStudent = async (req, res) => {
  try {
    const { roll_no, name, email } = req.body;

    if (!roll_no || !name) {
      return res.status(400).json({
        success: false,
        message: 'Roll number and name are required',
      });
    }

    const [result] = await db.query(
      'INSERT INTO students (roll_no, name, email) VALUES (?, ?, ?)',
      [roll_no, name, email || null]
    );

    res.status(201).json({
      success: true,
      message: 'Student added successfully',
      student_id: result.insertId,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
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
    const [students] = await db.query('SELECT * FROM students ORDER BY id');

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

    const [students] = await db.query('SELECT * FROM students WHERE id = ?', [id]);

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.json({
      success: true,
      data: students[0],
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

    const [students] = await db.query('SELECT * FROM students WHERE id = ?', [id]);

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const existingStudent = students[0];
    const updatedRollNo = roll_no !== undefined ? roll_no : existingStudent.roll_no;
    const updatedName = name !== undefined ? name : existingStudent.name;
    const updatedEmail = email !== undefined ? email : existingStudent.email;

    if (!updatedRollNo || !updatedName) {
      return res.status(400).json({
        success: false,
        message: 'Roll number and name cannot be empty',
      });
    }

    await db.query(
      'UPDATE students SET roll_no = ?, name = ?, email = ? WHERE id = ?',
      [updatedRollNo, updatedName, updatedEmail || null, id]
    );

    res.json({
      success: true,
      message: 'Student updated successfully',
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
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

    const [students] = await db.query('SELECT id FROM students WHERE id = ?', [id]);

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    await db.query('DELETE FROM students WHERE id = ?', [id]);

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
