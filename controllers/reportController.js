const db = require('../config/db');

const calculateGrade = (percentage) => {
  if (percentage >= 80) return 'A';
  if (percentage >= 60) return 'B';
  if (percentage >= 40) return 'C';
  return 'F';
};

const getStudentReport = async (req, res) => {
  try {
    const { id } = req.params;

    const [students] = await db.query('SELECT * FROM students WHERE id = ?', [id]);

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const [reportRows] = await db.query(
      `
      SELECT
        subjects.id AS subject_id,
        subjects.name AS subject_name,
        subjects.total_marks,
        marks.obtained_marks
      FROM subjects
      LEFT JOIN marks
        ON subjects.id = marks.subject_id
        AND marks.student_id = ?
      ORDER BY subjects.id
      `,
      [id]
    );

    if (reportRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No subjects found. Please add subjects first',
      });
    }

    let obtainedTotal = 0;
    let totalMarks = 0;
    const missingMarks = [];

    reportRows.forEach((row) => {
      totalMarks += row.total_marks;

      if (row.obtained_marks === null) {
        missingMarks.push(row.subject_name);
      } else {
        obtainedTotal += row.obtained_marks;
      }
    });

    const percentage = Number(((obtainedTotal / totalMarks) * 100).toFixed(2));
    const grade = calculateGrade(percentage);

    res.json({
      success: true,
      student: students[0],
      result: {
        subjects: reportRows,
        obtained_total: obtainedTotal,
        total_marks: totalMarks,
        percentage,
        grade,
        missing_marks_count: missingMarks.length,
        missing_marks: missingMarks,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while generating student report',
    });
  }
};

const getClassTopper = async (req, res) => {
  try {
    const [rows] = await db.query(
      `
      SELECT
        students.id AS student_id,
        students.roll_no,
        students.name,
        SUM(marks.obtained_marks) AS obtained_total,
        SUM(subjects.total_marks) AS total_marks,
        ROUND((SUM(marks.obtained_marks) / SUM(subjects.total_marks)) * 100, 2) AS percentage
      FROM students
      JOIN marks ON students.id = marks.student_id
      JOIN subjects ON marks.subject_id = subjects.id
      GROUP BY students.id, students.roll_no, students.name
      ORDER BY percentage DESC
      LIMIT 1
      `
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No marks found. Class topper cannot be calculated',
      });
    }

    const topper = rows[0];

    res.json({
      success: true,
      topper: {
        ...topper,
        grade: calculateGrade(topper.percentage),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while finding class topper',
    });
  }
};

const getSubjectWiseToppers = async (req, res) => {
  try {
    const [rows] = await db.query(
      `
      SELECT
        subjects.id AS subject_id,
        subjects.name AS subject_name,
        students.id AS student_id,
        students.roll_no,
        students.name AS student_name,
        marks.obtained_marks
      FROM marks
      JOIN subjects ON marks.subject_id = subjects.id
      JOIN students ON marks.student_id = students.id
      WHERE marks.obtained_marks = (
        SELECT MAX(m2.obtained_marks)
        FROM marks m2
        WHERE m2.subject_id = marks.subject_id
      )
      ORDER BY subjects.id
      `
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No marks found. Subject-wise toppers cannot be calculated',
      });
    }

    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while finding subject-wise toppers',
    });
  }
};

module.exports = {
  getStudentReport,
  getClassTopper,
  getSubjectWiseToppers,
};
