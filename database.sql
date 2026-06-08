CREATE DATABASE IF NOT EXISTS student_result_db;
USE student_result_db;

DROP TABLE IF EXISTS marks;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS students;

CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    roll_no VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    total_marks INT NOT NULL DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE marks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    subject_id INT NOT NULL,
    obtained_marks INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_marks_student
        FOREIGN KEY (student_id) REFERENCES students(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_marks_subject
        FOREIGN KEY (subject_id) REFERENCES subjects(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_student_subject UNIQUE (student_id, subject_id)
);

INSERT INTO students (roll_no, name, email) VALUES
('SE-001', 'Ali Khan', 'ali@example.com'),
('SE-002', 'Ayesha Ahmed', 'ayesha@example.com'),
('SE-003', 'Hamza Malik', 'hamza@example.com'),
('SE-004', 'Fatima Siddiqui', 'fatima@example.com'),
('SE-005', 'Muhammad Hassan', 'hassan@example.com'),
('SE-006', 'Sara Ahmed', 'sara@example.com'),
('SE-007', 'Ahmed Raza', 'ahmed.raza@example.com'),
('SE-008', 'Zainab Khan', 'zainab@example.com');

INSERT INTO subjects (name, total_marks) VALUES
('Database Systems', 100),
('Operating Systems', 100),
('Computer Networks', 100),
('Software Engineering', 100),
('Web Development', 100),
('Data Structures', 100);

INSERT INTO marks (student_id, subject_id, obtained_marks) VALUES
(1, 1, 85),
(1, 2, 78),
(1, 3, 90),
(1, 4, 88),
(1, 5, 92),
(1, 6, 81),
(2, 1, 92),
(2, 2, 88),
(2, 3, 81),
(2, 4, 95),
(2, 5, 89),
(2, 6, 87),
(3, 1, 70),
(3, 2, 65),
(3, 3, 72),
(3, 4, 68),
(3, 5, 75),
(3, 6, 73),
(4, 1, 88),
(4, 2, 91),
(4, 3, 85),
(4, 4, 92),
(4, 5, 86),
(4, 6, 89),
(5, 1, 76),
(5, 2, 79),
(5, 3, 82),
(5, 4, 80),
(5, 5, 84),
(5, 6, 77),
(6, 1, 93),
(6, 2, 87),
(6, 3, 91),
(6, 4, 94),
(6, 5, 95),
(6, 6, 92),
(7, 1, 71),
(7, 2, 74),
(7, 3, 69),
(7, 4, 76),
(7, 5, 73),
(7, 6, 78),
(8, 1, 89),
(8, 2, 86),
(8, 3, 88),
(8, 4, 91),
(8, 5, 87),
(8, 6, 90);
