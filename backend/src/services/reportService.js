const pool = require('../config/db');

// DAILY REPORT
const getDailyReport = async (userId, date) => {
  const result = await pool.query(
    `SELECT id,
            TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
            slot,
            value
     FROM readings
     WHERE user_id = $1
       AND reading_date = $2::date
     ORDER BY id ASC`,
    [userId, date]
  );

  const readings = result.rows;
  const values = readings.map(item => item.value);

  const average = values.length
    ? Number(
        (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)
      )
    : null;

  return {
    date,
    totalReadings: readings.length,
    average,
    minimum: values.length ? Math.min(...values) : null,
    maximum: values.length ? Math.max(...values) : null,
    readings
  };
};

// MONTHLY REPORT
const getMonthlyReport = async (userId, month) => {
  const startDate = `${month}-01`;

  const nextMonth = new Date(`${startDate}T00:00:00Z`);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);

  const endDate = nextMonth.toISOString().slice(0, 10);

  const summaryResult = await pool.query(
    `SELECT COUNT(*)::int AS total_readings,
            ROUND(AVG(value)::numeric, 1) AS average,
            MIN(value) AS minimum,
            MAX(value) AS maximum
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2::date
       AND reading_date < $3::date`,
    [userId, startDate, endDate]
  );

  const daysResult = await pool.query(
    `SELECT TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
            COUNT(*)::int AS total_readings,
            ROUND(AVG(value)::numeric, 1) AS average,
            MIN(value) AS minimum,
            MAX(value) AS maximum
     FROM readings
     WHERE user_id = $1
       AND reading_date >= $2::date
       AND reading_date < $3::date
     GROUP BY reading_date
     ORDER BY reading_date ASC`,
    [userId, startDate, endDate]
  );

  return {
    month,
    summary: summaryResult.rows[0],
    days: daysResult.rows
  };
};

module.exports = {
  getDailyReport,
  getMonthlyReport
};