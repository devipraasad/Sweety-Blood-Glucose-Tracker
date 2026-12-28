const validate = require('../middleware/validateMiddleware');

const validSlots = [
  'Morning',
  'After breakfast',
  'After lunch',
  'After dinner'
];

const isValidDate = (date) => {
  if (typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

const isFutureDate = (date) => {
  const today = new Date().toISOString().slice(0, 10);
  return date > today;
};

const checkReading = (req) => {
  const errors = [];
  const { reading_date, slot, value } = req.body;

  if (!isValidDate(reading_date)) {
    errors.push('Date must be a valid YYYY-MM-DD date');
  } else if (isFutureDate(reading_date)) {
    errors.push('Future dates are not allowed');
  }

  if (!validSlots.includes(slot)) {
    errors.push('Select a valid reading slot');
  }

  if (
    value === undefined ||
    value === null ||
    value === '' ||
    !Number.isInteger(Number(value)) ||
    Number(value) < 40 ||
    Number(value) > 600
  ) {
    errors.push('Glucose value must be an integer between 40 and 600');
  }

  return errors;
};

const validateAddReading = validate(checkReading);
const validateUpdateReading = validate((req) => {
  const errors = checkReading(req);

  if (!/^\d+$/.test(req.params.id)) {
    errors.push('Invalid reading ID');
  }

  return errors;
});

const validateDeleteReading = validate((req) => {
  const errors = [];

  if (!/^\d+$/.test(req.params.id)) {
    errors.push('Invalid reading ID');
  }

  return errors;
});

module.exports = {
  validateAddReading,
  validateUpdateReading,
  validateDeleteReading
};