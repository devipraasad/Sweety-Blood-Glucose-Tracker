require('dotenv').config();

const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await pool.query('SELECT NOW()');

    console.log('Database connected successfully!');

    app.listen(PORT, () => {
      console.log(`Sweety server running on port ${PORT}`);
      console.log(`URL: http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('Unable to start server:', error.message);
    process.exit(1);
  }
}

startServer();