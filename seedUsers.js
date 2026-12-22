import { pool } from './db.js';
import bcrypt from 'bcryptjs';

async function seedPortalUsers() {
  console.log("⏳ Running password hashing cipher sequences...");
  
  try {
    // Generate Work Factor 10 salted hashes
    const adminHash = await bcrypt.hash("admin12345", 10);
    const teacherHash = await bcrypt.hash("teacher12345", 10);
    const parentHash = await bcrypt.hash("password123", 10); // Mrs. R. Sithole's password

    const insertUserSql = `
      INSERT INTO users (email, password_hash, role, display_name)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), display_name = VALUES(display_name);
    `;

    // Seed Authentication users database
    await pool.query(insertUserSql, ['admin@academy.co.za', adminHash, 'administrator', 'Admin Executive']);
    await pool.query(insertUserSql, ['EMP-PRIN-902', teacherHash, 'teacher', 'Mr. T. Baloyi']);
    await pool.query(insertUserSql, ['sithole@example.com', parentHash, 'parent', 'Mrs. R. Sithole']);

    // Seed structural link entries into data tables to test isolated lookups
    await pool.query(`
      INSERT INTO parents (id, name, email, phone) 
      VALUES (10, 'Mrs. R. Sithole', 'sithole@example.com', '073 111 2222')
      ON DUPLICATE KEY UPDATE name=VALUES(name);
    `);

    await pool.query(`
      INSERT INTO learners (id, parent_id, first_name, last_name, admission_number, grade_id) 
      VALUES (901, 10, 'Sipho', 'Sithole', 'KCA-2026-084', 8)
      ON DUPLICATE KEY UPDATE admission_number=VALUES(admission_number);
    `);

    console.log("🚀 Secure, encrypted stakeholders seeded live on Afrihost database!");
    
    const [rows] = await pool.query('SELECT id, email, role, password_hash FROM users');
    console.table(rows);
    
    process.exit(0);

  } catch (err) {
    console.error("❌ Seeding transaction error:", err.message);
    process.exit(1);
  }
}

seedPortalUsers();