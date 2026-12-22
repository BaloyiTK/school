import { pool } from './db.js';

async function buildAfrihostSchema() {
  console.log("⏳ Initializing table generation loops on Afrihost remote MySQL engine...");
  
  try {
    // Test database port handshake
    const [status] = await pool.query('SELECT 1 AS connection_test');
    if (status[0]?.connection_test === 1) {
      console.log("✅ Database verification successful.");
    }

    // 1. Create Core Authentication Users Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('administrator', 'teacher', 'parent', 'learner') NOT NULL,
        display_name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 2. Create Parents Information Directory Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS parents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 3. Create Learners Roster Matrix Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS learners (
        id INT AUTO_INCREMENT PRIMARY KEY,
        parent_id INT,
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        admission_number VARCHAR(100) UNIQUE NOT NULL,
        grade_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log("🎉 Afrihost database structural schema synced successfully!");
    process.exit(0);

  } catch (error) {
    console.error("❌ Schema synchronization error:", error.message);
    process.exit(1);
  }
}

buildAfrihostSchema();