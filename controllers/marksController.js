const db = require('../config/db');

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

    const [students] = await db.query('SELECT id FROM students WHERE id = ?', [student_id]);

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const [subjects] = await db.query('SELECT id, total_marks FROM subjects WHERE id = ?', [subject_id]);

    if (subjects.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    if (obtained_marks > subjects[0].total_marks) {
      return res.status(400).json({
        success: false,
        message: `Obtained marks cannot be greater than ${subjects[0].total_marks}`,
      });
    }

    const [result] = await db.query(
      'INSERT INTO marks (student_id, subject_id, obtained_marks) VALUES (?, ?, ?)',
      [student_id, subject_id, obtained_marks]
    );

    res.status(201).json({
      success: true,
      message: 'Marks added successfully',
      marks_id: result.insertId,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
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
    const [marksData] = await db.query('SELECT * FROM marks ORDER BY id');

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

    const [marksRows] = await db.query('SELECT * FROM marks WHERE id = ?', [id]);

    if (marksRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Marks record not found',
      });
    }

    const existingMark = marksRows[0];
    const updatedStudentId = student_id !== undefined ? student_id : existingMark.student_id;
    const updatedSubjectId = subject_id !== undefined ? subject_id : existingMark.subject_id;
    const updatedObtainedMarks = obtained_marks !== undefined ? obtained_marks : existingMark.obtained_marks;

    if (updatedObtainedMarks < 0) {
      return res.status(400).json({
        success: false,
        message: 'Obtained marks cannot be negative',
      });
    }

    const [students] = await db.query('SELECT id FROM students WHERE id = ?', [updatedStudentId]);
    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const [subjects] = await db.query('SELECT id, total_marks FROM subjects WHERE id = ?', [updatedSubjectId]);
    if (subjects.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    if (updatedObtainedMarks > subjects[0].total_marks) {
      return res.status(400).json({
        success: false,
        message: `Obtained marks cannot be greater than ${subjects[0].total_marks}`,
      });
    }

    const [duplicateCheck] = await db.query(
      'SELECT id FROM marks WHERE student_id = ? AND subject_id = ? AND id <> ?',
      [updatedStudentId, updatedSubjectId, id]
    );

    if (duplicateCheck.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Marks for this student and subject already exist',
      });
    }

    await db.query(
      'UPDATE marks SET student_id = ?, subject_id = ?, obtained_marks = ? WHERE id = ?',
      [updatedStudentId, updatedSubjectId, updatedObtainedMarks, id]
    );

    res.json({
      success: true,
      message: 'Marks updated successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while updating marks',
    });
  }
};

const deleteMarks = async (req, res) => {
  try {
    const { id } = req.params;

    const [marksRows] = await db.query('SELECT id FROM marks WHERE id = ?', [id]);

    if (marksRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Marks record not found',
      });
    }

    await db.query('DELETE FROM marks WHERE id = ?', [id]);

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
