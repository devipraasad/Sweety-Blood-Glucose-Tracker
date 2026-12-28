const pool = require('../config/db');

// ADD READING
const addReading = async (userId, data) => {
  const { reading_date, slot, value } = data;

  const result = await pool.query(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, reading_date, slot, Number(value)]
  );

  return result.rows[0];
};

// GET READINGS
const getReadings = async (userId, date) => {
  let query = `
    SELECT id,
           TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
           slot,
           value,
           created_at,
           updated_at
    FROM readings
    WHERE user_id = $1
  `;

  const params = [userId];

  if (date) {
    query += ' AND reading_date = $2::date';
    params.push(date);
  }

  query += ' ORDER BY reading_date DESC, id DESC';

  const result = await pool.query(query, params);

  return result.rows;
};

// UPDATE READING
const updateReading = async (userId, readingId, data) => {
  const { reading_date, slot, value } = data;

  const result = await pool.query(
    `UPDATE readings
     SET reading_date = $1,
         slot = $2,
         value = $3,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4 AND user_id = $5
     RETURNING *`,
    [reading_date, slot, Number(value), readingId, userId]
  );

  return result.rows[0] || null;
};

// DELETE READING
const deleteReading = async (userId, readingId) => {
  const result = await pool.query(
    `DELETE FROM readings
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [readingId, userId]
  );

  return result.rows[0] || null;
};

module.exports = {
  addReading,
  getReadings,
  updateReading,
  deleteReading
};