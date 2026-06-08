const express = require('express');
const router = express.Router();

const {
  getStudentReport,
  getClassTopper,
  getSubjectWiseToppers,
} = require('../controllers/reportController');

router.get('/student/:id', getStudentReport);
router.get('/topper/class', getClassTopper);
router.get('/topper/subjects', getSubjectWiseToppers);

module.exports = router;
