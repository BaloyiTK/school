// backend/db.js

require('dotenv').config();

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kaziaro4t2a2_school_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Shared JWT secret
const MASTER_JWT_SECRET =
  process.env.MASTER_JWT_SECRET ||
  'SA_SCHOOL_PORTAL_CORE_SECRET_HASH_2026';

// Verify database connection on startup
(async () => {
  try {
    console.log('\n🔄 [DATABASE]: Attempting MySQL connection...');
    console.log(`   Host     : ${process.env.DB_HOST || 'localhost'}`);
    console.log(`   Database : ${process.env.DB_NAME || 'kaziaro4t2a2_school_db'}`);
    console.log(`   User     : ${process.env.DB_USER || 'root'}`);

    const connection = await pool.getConnection();

    const [rows] = await connection.query(
      'SELECT DATABASE() AS databaseName, NOW() AS serverTime'
    );

    console.log('✅ [DATABASE]: MySQL connection established successfully!');
    console.log(`   Connected Database : ${rows[0].databaseName}`);
    console.log(`   Server Time        : ${rows[0].serverTime}`);

    connection.release();
  } catch (err) {
    console.error('\n❌ [DATABASE]: MySQL connection failed!');
    console.error('   Message:', err.message);
    console.error('   Code   :', err.code);

    if (err.errno) {
      console.error('   Errno  :', err.errno);
    }

    console.error('\n🚨 Full error object:');
    console.error(err);

    // Optional: stop the application if the DB is unavailable.
    process.exit(1);
  }
})();

module.exports = {
  pool,
  MASTER_JWT_SECRET
};