const express = require('express');
const router = express.Router();

const {
  getStudentReport,
  getMyReport,
  getClassTopper,
  getSubjectWiseToppers,
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/student/me', authorize('student'), getMyReport);
router.get('/student/:id', authorize('admin'), getStudentReport);
router.get('/topper/class', getClassTopper);
router.get('/topper/subjects', getSubjectWiseToppers);

module.exports = router;
