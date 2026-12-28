const readingService = require('../services/readingService');

// ADD READING
const addReading = async (req, res) => {
  try {
    const reading = await readingService.addReading(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: 'Reading added successfully',
      reading
    });

  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Reading already exists for this slot and date'
      });
    }

    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET READINGS
const getReadings = async (req, res) => {
  try {
    const readings = await readingService.getReadings(
      req.user.id,
      req.query.date
    );

    res.json({
      success: true,
      count: readings.length,
      readings
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// UPDATE READING
const updateReading = async (req, res) => {
  try {
    const reading = await readingService.updateReading(
      req.user.id,
      req.params.id,
      req.body
    );

    if (!reading) {
      return res.status(404).json({
        message: 'Reading not found'
      });
    }

    res.json({
      success: true,
      message: 'Reading updated successfully',
      reading
    });

  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        message: 'Reading already exists for this slot and date'
      });
    }

    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE READING
const deleteReading = async (req, res) => {
  try {
    const deleted = await readingService.deleteReading(
      req.user.id,
      req.params.id
    );

    if (!deleted) {
      return res.status(404).json({
        message: 'Reading not found'
      });
    }

    res.json({
      success: true,
      message: 'Reading deleted successfully'
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  addReading,
  getReadings,
  updateReading,
  deleteReading
};