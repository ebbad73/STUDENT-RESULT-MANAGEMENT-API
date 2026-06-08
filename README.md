# Student Result Management System

A RESTful Student Result Management System built with **Node.js, Express.js,
MySQL, HTML, CSS, and JavaScript**.

The project focuses on backend API development, SQL relationships,
result calculation logic, and basic frontend testing through the browser.

---

## Features

- Manage students, subjects, and marks
- Generate a complete student result report
- Calculate total marks, percentage, and grade
- Find class topper
- Find subject-wise toppers
- Handle duplicate student entries
- Handle duplicate marks entries
- Handle student not found cases
- Show missing marks in student reports
- Basic browser-based frontend included

---

## Tech Stack

| Category | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | MySQL |
| Packages | mysql2, dotenv, cors |
| Frontend | HTML, CSS, JavaScript |

---

## Database Design

The system uses three main tables:

| Table | Purpose |
|---|---|
| `students` | Stores student details such as roll number, name, and email |
| `subjects` | Stores subject name and total marks |
| `marks` | Stores obtained marks for each student in each subject |

The `marks` table includes foreign keys:

```text
marks.student_id  → students.id
marks.subject_id  → subjects.id
```

It also has a unique constraint on:

```text
(student_id, subject_id)
```

This prevents duplicate marks for the same student in the same subject.

---

## Grade Logic

```js
if (percentage >= 80) grade = "A";
else if (percentage >= 60) grade = "B";
else if (percentage >= 40) grade = "C";
else grade = "F";
```

---

## Getting Started

### 1. Clone or Download the Project

```bash
cd student-result-management-api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file using `.env.example`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_result_db
```

### 4. Import the Database

Run the `database.sql` file in MySQL Workbench, phpMyAdmin, or MySQL terminal.

Using MySQL terminal:

```sql
SOURCE database.sql;
```

Or manually copy and run the SQL code from `database.sql`.

### 5. Start the Server

```bash
npm run dev
```

The application will run at:

```text
http://localhost:5000
```

Open this URL in the browser to use the basic frontend.

---

## Frontend

The frontend is located inside the `public` folder.

It allows users to:

- Add students
- Add subjects
- Add marks
- Generate student reports
- View class topper
- View subject-wise toppers

The frontend uses simple HTML, CSS, and JavaScript. No frontend framework is required.

---

## API Endpoints

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |

---

## Students API

### Add Student

```http
POST /api/students
```

Request body:

```json
{
  "roll_no": "SE-004",
  "name": "Sara Ahmed",
  "email": "sara@example.com"
}
```

### Get All Students

```http
GET /api/students
```

### Get Student By ID

```http
GET /api/students/:id
```

### Update Student

```http
PUT /api/students/:id
```

Request body:

```json
{
  "roll_no": "SE-004",
  "name": "Sara Ahmed",
  "email": "sara@example.com"
}
```

### Delete Student

```http
DELETE /api/students/:id
```

---

## Subjects API

### Add Subject

```http
POST /api/subjects
```

Request body:

```json
{
  "name": "Software Engineering",
  "total_marks": 100
}
```

### Get All Subjects

```http
GET /api/subjects
```

### Update Subject

```http
PUT /api/subjects/:id
```

Request body:

```json
{
  "name": "Software Engineering",
  "total_marks": 100
}
```

### Delete Subject

```http
DELETE /api/subjects/:id
```

---

## Marks API

### Add Marks

```http
POST /api/marks
```

Request body:

```json
{
  "student_id": 1,
  "subject_id": 1,
  "obtained_marks": 85
}
```

### Update Marks

```http
PUT /api/marks/:id
```

Request body:

```json
{
  "student_id": 1,
  "subject_id": 1,
  "obtained_marks": 90
}
```

### Delete Marks

```http
DELETE /api/marks/:id
```

---

## Reports API

### Get Student Full Report

```http
GET /api/reports/student/:id
```

This returns:

- Student details
- Subject-wise marks
- Total marks
- Obtained marks
- Percentage
- Grade
- Missing marks list

### Get Class Topper

```http
GET /api/reports/topper/class
```

### Get Subject-Wise Toppers

```http
GET /api/reports/topper/subjects
```

---

## Example API Flow

```text
1. POST /api/students
2. POST /api/subjects
3. POST /api/marks
4. GET  /api/reports/student/:id
5. GET  /api/reports/topper/class
6. GET  /api/reports/topper/subjects
```

Example student:

```json
{
  "roll_no": "SE-004",
  "name": "Sara Ahmed",
  "email": "sara@example.com"
}
```

Example subject:

```json
{
  "name": "Software Engineering",
  "total_marks": 100
}
```

Example marks:

```json
{
  "student_id": 1,
  "subject_id": 1,
  "obtained_marks": 85
}
```

---

## Error Handling

| Case | Status Code | Description |
|---|---|---|
| Student not found | `404` | Returned when the requested student does not exist |
| Duplicate student | `409` | Returned when the same roll number or email already exists |
| Duplicate marks | `409` | Returned when marks for the same student and subject already exist |
| Missing marks | Handled in report | Subjects without marks are shown in the student report |

The student report uses a `LEFT JOIN`, so subjects with missing marks are also included.

---

## Project Structure

```text
student-result-management-api/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── studentController.js
│   ├── subjectController.js
│   ├── marksController.js
│   └── reportController.js
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── routes/
│   ├── studentRoutes.js
│   ├── subjectRoutes.js
│   ├── marksRoutes.js
│   └── reportRoutes.js
│
├── app.js
├── database.sql
├── package.json
├── .env.example
└── README.md
```

---

## Assignment Checklist

- MySQL database schema with `students`, `subjects`, and `marks` tables
- Foreign key from `marks.student_id` to `students.id`
- Foreign key from `marks.subject_id` to `subjects.id`
- CRUD endpoints for students, subjects, and marks
- Student full report with total marks, percentage, grade, and missing marks
- Class topper endpoint
- Subject-wise topper endpoint
- Grade calculation logic using `A`, `B`, `C`, and `F`
- Duplicate entries handled with `409` status codes
- Student not found handled with `404` status codes
- Basic frontend for browser testing

---

## Notes

This project is intentionally kept simple, clean, and beginner-friendly. The backend
handles the main business logic, while the frontend provides a lightweight
interface to test the API without requiring any additional frontend framework.
