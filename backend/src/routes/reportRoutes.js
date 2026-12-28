const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  validateDailyReport,
  validateMonthlyReport
} = require('../validations/reportValidation');

const {
  dailyReport,
  monthlyReport
} = require('../controllers/reportController');

router.use(protect);

router.get('/daily', validateDailyReport, dailyReport);
router.get('/monthly', validateMonthlyReport, monthlyReport);

module.exports = router;