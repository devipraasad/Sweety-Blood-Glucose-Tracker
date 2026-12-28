const validate = require('../middleware/validateMiddleware');

const validateDailyReport = validate((req) => {
  const errors = [];
  const { date } = req.query;

  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.push('Date must be in YYYY-MM-DD format');
    } else {
      const parsed = new Date(`${date}T00:00:00Z`);

      if (
        Number.isNaN(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== date
      ) {
        errors.push('Invalid date');
      } else if (date > new Date().toISOString().slice(0, 10)) {
        errors.push('Future dates are not allowed');
      }
    }
  }

  return errors;
});

const validateMonthlyReport = validate((req) => {
  const errors = [];
  const { month } = req.query;

  if (
    month &&
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)
  ) {
    errors.push('Month must be in YYYY-MM format');
  }

  return errors;
});

module.exports = {
  validateDailyReport,
  validateMonthlyReport
};