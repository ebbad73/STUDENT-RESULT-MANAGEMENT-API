const mysql = require('mysql2/promise');
require('dotenv').config();

const importDatabase = async () => {
  try {
    // Create connection to MySQL server (not database)
    let connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

    // Create database
    await connection.query('CREATE DATABASE IF NOT EXISTS student_result_db');
    console.log('✓ Database created/verified');

    await connection.end();

    // Create new connection to the database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: 'student_result_db'
    });

    // Drop existing tables
    await connection.query('DROP TABLE IF EXISTS marks');
    await connection.query('DROP TABLE IF EXISTS subjects');
    await connection.query('DROP TABLE IF EXISTS students');
    console.log('✓ Dropped existing tables');

    // Create students table
    await connection.query(`
      CREATE TABLE students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        roll_no VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Created students table');

    // Create subjects table
    await connection.query(`
      CREATE TABLE subjects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        total_marks INT NOT NULL DEFAULT 100,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Created subjects table');

    // Create marks table
    await connection.query(`
      CREATE TABLE marks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        subject_id INT NOT NULL,
        obtained_marks INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_marks_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        CONSTRAINT fk_marks_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
        CONSTRAINT unique_student_subject UNIQUE (student_id, subject_id)
      )
    `);
    console.log('✓ Created marks table');

    // Insert students
    const studentData = [
      ['SE-001', 'Ali Khan', 'ali@example.com'],
      ['SE-002', 'Ayesha Ahmed', 'ayesha@example.com'],
      ['SE-003', 'Hamza Malik', 'hamza@example.com'],
      ['SE-004', 'Fatima Siddiqui', 'fatima@example.com'],
      ['SE-005', 'Muhammad Hassan', 'hassan@example.com'],
      ['SE-006', 'Sara Ahmed', 'sara@example.com'],
      ['SE-007', 'Ahmed Raza', 'ahmed.raza@example.com'],
      ['SE-008', 'Zainab Khan', 'zainab@example.com'],
    ];

    for (const [roll_no, name, email] of studentData) {
      await connection.execute(
        'INSERT INTO students (roll_no, name, email) VALUES (?, ?, ?)',
        [roll_no, name, email]
      );
    }
    console.log('✓ Inserted 8 students');

    // Insert subjects
    const subjectData = [
      ['Database Systems', 100],
      ['Operating Systems', 100],
      ['Computer Networks', 100],
      ['Software Engineering', 100],
      ['Web Development', 100],
      ['Data Structures', 100],
    ];

    for (const [name, total_marks] of subjectData) {
      await connection.execute(
        'INSERT INTO subjects (name, total_marks) VALUES (?, ?)',
        [name, total_marks]
      );
    }
    console.log('✓ Inserted 6 subjects');

    // Insert marks
    const marksData = [
      [1, 1, 85], [1, 2, 78], [1, 3, 90], [1, 4, 88], [1, 5, 92], [1, 6, 81],
      [2, 1, 92], [2, 2, 88], [2, 3, 81], [2, 4, 95], [2, 5, 89], [2, 6, 87],
      [3, 1, 70], [3, 2, 65], [3, 3, 72], [3, 4, 68], [3, 5, 75], [3, 6, 73],
      [4, 1, 88], [4, 2, 91], [4, 3, 85], [4, 4, 92], [4, 5, 86], [4, 6, 89],
      [5, 1, 76], [5, 2, 79], [5, 3, 82], [5, 4, 80], [5, 5, 84], [5, 6, 77],
      [6, 1, 93], [6, 2, 87], [6, 3, 91], [6, 4, 94], [6, 5, 95], [6, 6, 92],
      [7, 1, 71], [7, 2, 74], [7, 3, 69], [7, 4, 76], [7, 5, 73], [7, 6, 78],
      [8, 1, 89], [8, 2, 86], [8, 3, 88], [8, 4, 91], [8, 5, 87], [8, 6, 90],
    ];

    for (const [student_id, subject_id, obtained_marks] of marksData) {
      await connection.execute(
        'INSERT INTO marks (student_id, subject_id, obtained_marks) VALUES (?, ?, ?)',
        [student_id, subject_id, obtained_marks]
      );
    }
    console.log('✓ Inserted 48 marks records');

    await connection.end();
    console.log('\n✅ Database imported successfully!\n   - 8 Students\n   - 6 Subjects\n   - 48 Marks Records');
  } catch (error) {
    console.error('❌ Database import error:', error.message);
    process.exit(1);
  }
};

importDatabase();
