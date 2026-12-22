// backend/seedRandomData.js
import { pool } from './db.js';

// Pool arrays for generating authentic South African identities
const parentPool = [
  { name: 'Mr. S. Ndlovu', email: 'ndlovu@example.com', phone: '081 777 8888' },
  { name: 'Mrs. N. Naidoo', email: 'naidoo@domain.com', phone: '072 999 0000' },
  { name: 'Mr. C. Smit', email: 'smit@yahoo.com', phone: '063 222 3333' },
  { name: 'Ms. Z. Cele', email: 'cele@example.com', phone: '084 444 5555' },
  { name: 'Mrs. R. Sithole', email: 'sithole@example.com', phone: '073 111 2222' },
  { name: 'Mr. J. Khumalo', email: 'khumalo@domain.com', phone: '082 333 4444' },
  { name: 'Dr. A. Mokoena', email: 'mokoena@yahoo.com', phone: '061 555 6666' },
  { name: 'Mrs. F. Patel', email: 'patel@academy.co.za', phone: '071 222 9988' },
  { name: 'Mr. G. van der Merwe', email: 'vdmerwe@domain.com', phone: '083 456 7890' },
  { name: 'Ms. T. Modise', email: 'modise@example.com', phone: '062 888 1122' },
  { name: 'Mr. K. Pillay', email: 'pillay@yahoo.com', phone: '074 555 4433' },
  { name: 'Mrs. L. Botha', email: 'botha@domain.com', phone: '081 123 4567' },
  { name: 'Adv. M. Nkosi', email: 'nkosi@law.co.za', phone: '079 888 7766' },
  { name: 'Mr. D. Govender', email: 'govender@example.com', phone: '082 777 1100' },
  { name: 'Ms. P. Mazibuko', email: 'mazibuko@domain.com', phone: '065 444 3322' }
];

const studentFirstNames = [
  'Sipho', 'Thando', 'Bongani', 'Lerato', 'Amogelang', 'Lungile', 'Devan', 'Pieter', 'Amahle',
  'Zama', 'Priyanka', 'Johan', 'Bandile', 'Sifiso', 'Thaveshan', 'Anika', 'Khanyisile', 'Jabulani',
  'Nkosana', 'Ruan', 'Naledi', 'Kabelo', 'Ntando', 'Sibusiso', 'Kiara', 'Tendai', 'Chantel', 'Rethabile',
  'Tshepo', 'Zubair', 'Fatima', 'Duan', 'Mbali', 'Ndivhuwo', 'Junior', 'Gugulethu', 'Siyabonga'
];

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomRange(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function runRandomSeeder() {
  console.log("⏳ Clearing out old directory tables to prevent indexing conflicts...");
  
  try {
    // Drop constraints briefly to clear data cleanly
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    await pool.query('TRUNCATE TABLE learners');
    await pool.query('TRUNCATE TABLE parents');
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log("🚀 Injecting parent entities into Afrihost MySQL layout...");
    const parentIds = [];

    for (const p of parentPool) {
      const [res] = await pool.query(
        'INSERT INTO parents (name, email, phone) VALUES (?, ?, ?)',
        [p.name, p.email, p.phone]
      );
      parentIds.push({ id: res.insertId, lastName: p.name.split('. ').pop() });
    }

    console.log("🎲 Generating randomized learner assignments per family node...");
    let studentCounter = 100;

    for (const parent of parentIds) {
      // Randomize how many children each parent has (between 1 and 3)
      const childCount = getRandomRange(1, 3);

      for (let i = 0; i < childCount; i++) {
        const firstName = getRandomItem(studentFirstNames);
        const lastName = parent.lastName; // Pass family name down organically
        const admissionNumber = `KCA-2026-${studentCounter++}`;
        
        // Randomize the distribution across secondary grades (Grades 8 to 12)
        const gradeId = getRandomRange(8, 12); 

        await pool.query(
          'INSERT INTO learners (first_name, last_name, admission_number, grade_id, parent_id) VALUES (?, ?, ?, ?, ?)',
          [firstName, lastName, admissionNumber, gradeId, parent.id]
        );
      }
    }

    // Print quick metric readouts to confirm randomized layout spread
    const [totals] = await pool.query('SELECT COUNT(*) AS total FROM learners');
    const [grades] = await pool.query('SELECT grade_id, COUNT(*) AS count FROM learners GROUP BY grade_id ORDER BY grade_id');
    
    console.log(`\n🎉 Random data generation sequence successful!`);
    console.log(`📊 Total System Enrolled: ${totals[0].total} Learners created dynamically.`);
    console.table(grades);

    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding operational transaction failure:", error);
    process.exit(1);
  }
}

runRandomSeeder();