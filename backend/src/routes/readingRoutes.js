const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  validateAddReading,
  validateUpdateReading,
  validateDeleteReading
} = require('../validations/readingValidation');

const {
  addReading,
  getReadings,
  updateReading,
  deleteReading
} = require('../controllers/readingController');

router.use(protect);

router.post('/', validateAddReading, addReading);
router.get('/', getReadings);
router.put('/:id', validateUpdateReading, updateReading);
router.delete('/:id', validateDeleteReading, deleteReading);

module.exports = router;