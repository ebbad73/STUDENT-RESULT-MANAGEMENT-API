const mongoose = require('mongoose');
const Student = require('../models/Student');
const Subject = require('../models/Subject');
const Marks = require('../models/Marks');

const calculateGrade = (percentage) => {
  if (percentage >= 80) return 'A';
  if (percentage >= 60) return 'B';
  if (percentage >= 40) return 'C';
  return 'F';
};

const buildStudentReport = async (studentId) => {
  const student = await Student.findById(studentId);

  if (!student) {
    return { notFound: true };
  }

  const subjects = await Subject.find().sort({ created_at: 1 });

  if (subjects.length === 0) {
    return { noSubjects: true };
  }

  const marksForStudent = await Marks.find({ student_id: studentId });
  const marksBySubject = new Map(
    marksForStudent.map((mark) => [mark.subject_id.toString(), mark.obtained_marks])
  );

  let obtainedTotal = 0;
  let totalMarks = 0;
  const missingMarks = [];

  const reportSubjects = subjects.map((subject) => {
    const obtained = marksBySubject.has(subject._id.toString())
      ? marksBySubject.get(subject._id.toString())
      : null;

    totalMarks += subject.total_marks;

    if (obtained === null) {
      missingMarks.push(subject.name);
    } else {
      obtainedTotal += obtained;
    }

    return {
      subject_id: subject._id,
      subject_name: subject.name,
      total_marks: subject.total_marks,
      obtained_marks: obtained,
    };
  });

  const percentage = Number(((obtainedTotal / totalMarks) * 100).toFixed(2));
  const grade = calculateGrade(percentage);

  return {
    student,
    result: {
      subjects: reportSubjects,
      obtained_total: obtainedTotal,
      total_marks: totalMarks,
      percentage,
      grade,
      missing_marks_count: missingMarks.length,
      missing_marks: missingMarks,
    },
  };
};

const getStudentReport = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    if (req.user.role === 'student' && String(req.user.student_id) !== id) {
      return res.status(403).json({
        success: false,
        message: 'You can only view your own report',
      });
    }

    const report = await buildStudentReport(id);

    if (report.notFound) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    if (report.noSubjects) {
      return res.status(404).json({
        success: false,
        message: 'No subjects found. Please add subjects first',
      });
    }

    res.json({
      success: true,
      student: report.student,
      result: report.result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while generating student report',
    });
  }
};

const getMyReport = async (req, res) => {
  try {
    if (!req.user.student_id) {
      return res.status(404).json({
        success: false,
        message: 'No student profile linked to this account',
      });
    }

    const report = await buildStudentReport(req.user.student_id);

    if (report.notFound) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    if (report.noSubjects) {
      return res.status(404).json({
        success: false,
        message: 'No subjects found. Please add subjects first',
      });
    }

    res.json({
      success: true,
      student: report.student,
      result: report.result,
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
    const rows = await Marks.aggregate([
      {
        $lookup: {
          from: 'subjects',
          localField: 'subject_id',
          foreignField: '_id',
          as: 'subject',
        },
      },
      { $unwind: '$subject' },
      {
        $group: {
          _id: '$student_id',
          obtained_total: { $sum: '$obtained_marks' },
          total_marks: { $sum: '$subject.total_marks' },
        },
      },
      {
        $addFields: {
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$obtained_total', '$total_marks'] }, 100] }, 2],
          },
        },
      },
      { $sort: { percentage: -1 } },
      { $limit: 1 },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
    ]);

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
        student_id: topper.student._id,
        roll_no: topper.student.roll_no,
        name: topper.student.name,
        obtained_total: topper.obtained_total,
        total_marks: topper.total_marks,
        percentage: topper.percentage,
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
    const rows = await Marks.aggregate([
      {
        $group: {
          _id: '$subject_id',
          max_marks: { $max: '$obtained_marks' },
        },
      },
      {
        $lookup: {
          from: 'marks',
          let: { subjectId: '$_id', maxMarks: '$max_marks' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$subject_id', '$$subjectId'] },
                    { $eq: ['$obtained_marks', '$$maxMarks'] },
                  ],
                },
              },
            },
          ],
          as: 'topMarks',
        },
      },
      { $unwind: '$topMarks' },
      {
        $lookup: {
          from: 'subjects',
          localField: '_id',
          foreignField: '_id',
          as: 'subject',
        },
      },
      { $unwind: '$subject' },
      {
        $lookup: {
          from: 'students',
          localField: 'topMarks.student_id',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      { $sort: { 'subject._id': 1 } },
    ]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No marks found. Subject-wise toppers cannot be calculated',
      });
    }

    const data = rows.map((row) => ({
      subject_id: row.subject._id,
      subject_name: row.subject.name,
      student_id: row.student._id,
      roll_no: row.student.roll_no,
      student_name: row.student.name,
      obtained_marks: row.topMarks.obtained_marks,
    }));

    res.json({
      success: true,
      data,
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
  getMyReport,
  getClassTopper,
  getSubjectWiseToppers,
};
