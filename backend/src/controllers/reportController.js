const reportService = require('../services/reportService');

// DAILY REPORT
const dailyReport = async (req, res) => {
  try {
    const date = req.query.date ||
      new Date().toISOString().slice(0, 10);

    const report = await reportService.getDailyReport(
      req.user.id,
      date
    );

    res.json({
      success: true,
      report
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// MONTHLY REPORT
const monthlyReport = async (req, res) => {
  try {
    const month = req.query.month ||
      new Date().toISOString().slice(0, 7);

    const report = await reportService.getMonthlyReport(
      req.user.id,
      month
    );

    res.json({
      success: true,
      report
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  dailyReport,
  monthlyReport
};