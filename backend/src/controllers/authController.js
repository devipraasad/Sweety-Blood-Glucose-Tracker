const authService = require('../services/authService');

const register = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      ...result
    });

  } catch (error) {
    console.error('Register error:', error.message);

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }

    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : 'Server error'
    });
  }
};

const login = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      ...result
    });

  } catch (error) {
    console.error('Login error:', error.message);

    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : 'Server error'
    });
  }
};

module.exports = {
  register,
  login
};