const express = require('express');
const router = express.Router();

const {
  addSubject,
  getAllSubjects,
  updateSubject,
  deleteSubject,
} = require('../controllers/subjectController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.post('/', addSubject);
router.get('/', getAllSubjects);
router.put('/:id', updateSubject);
router.delete('/:id', deleteSubject);

module.exports = router;
