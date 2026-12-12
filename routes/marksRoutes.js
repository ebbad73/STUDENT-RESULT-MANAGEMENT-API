const express = require('express');
const router = express.Router();

const {
  addMarks,
  getAllMarks,
  updateMarks,
  deleteMarks,
} = require('../controllers/marksController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.post('/', addMarks);
router.get('/', getAllMarks);
router.put('/:id', updateMarks);
router.delete('/:id', deleteMarks);

module.exports = router;
