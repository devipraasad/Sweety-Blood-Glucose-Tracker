const validate = require('../middleware/validateMiddleware');

const validateRegister = validate((req) => {
  const errors = [];
  const { name, email, password } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('Name is required');
  } else if (name.trim().length > 100) {
    errors.push('Name cannot exceed 100 characters');
  }

  if (!email || typeof email !== 'string') {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push('Enter a valid email address');
  } else if (email.trim().length > 255) {
    errors.push('Email cannot exceed 255 characters');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
  } else if (password.length < 6) {
    errors.push('Password must contain at least 6 characters');
  } else if (password.length > 72) {
    errors.push('Password cannot exceed 72 characters');
  }

  return errors;
});

const validateLogin = validate((req) => {
  const errors = [];
  const { email, password } = req.body;

  if (!email || typeof email !== 'string') {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push('Enter a valid email address');
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
  }

  return errors;
});

module.exports = {
  validateRegister,
  validateLogin
};