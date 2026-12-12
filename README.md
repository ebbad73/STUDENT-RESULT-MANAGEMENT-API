# Student Result Management System

A RESTful Student Result Management System built with **Node.js, Express.js,
MongoDB (Mongoose), HTML, CSS, and JavaScript**, with signup/login
authentication, role-based authorization (admin / student), and a
browser-based dashboard.

The project focuses on backend API development, authentication &
authorization, document data modeling, result calculation logic, and a
small frontend for testing in the browser.

---

## Features

- Signup and login with hashed passwords (bcrypt) and JWT sessions stored in
  an httpOnly cookie
- Two roles: **admin** (manages everything) and **student** (views only
  their own results)
- Manage students, subjects, and marks (admin only)
- Generate a complete student result report
- Calculate total marks, percentage, and grade
- Find class topper
- Find subject-wise toppers
- Students can view and download their own result report
- Handle duplicate student entries
- Handle duplicate marks entries
- Handle student not found cases
- Show missing marks in student reports
- Browser-based dashboard with login/signup pages and role-aware UI

---

## Tech Stack

| Category | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | bcryptjs, jsonwebtoken, cookie-parser (JWT in httpOnly cookie) |
| Frontend | HTML, CSS, JavaScript |

---

## Database Design

The system uses four main collections:

| Collection | Purpose |
|---|---|
| `users` | Login accounts: name, email, hashed password, role, and (for students) a link to their `Student` document |
| `students` | Stores student details such as roll number, name, and email |
| `subjects` | Stores subject name and total marks |
| `marks` | Stores obtained marks for each student in each subject |

`marks` documents reference:

```text
marks.student_id  -> students._id
marks.subject_id  -> subjects._id
```

A unique compound index on `(student_id, subject_id)` prevents duplicate
marks for the same student in the same subject. Deleting a student or
subject also removes its related marks.

---

## Authentication & Authorization

- **Signup** (`POST /api/auth/signup`) creates an account as `admin` or
  `student`. A student signup requires a `roll_no`; if a student profile
  with that roll number already exists it is linked to the new account,
  otherwise a new student profile is created automatically.
- **Login** (`POST /api/auth/login`) verifies the password and sets a
  signed JWT in an `httpOnly` cookie (`token`). The cookie is sent
  automatically on subsequent requests from the browser.
- **Logout** (`POST /api/auth/logout`) clears the cookie.
- **Current user** (`GET /api/auth/me`) returns the logged-in user's
  profile; used by the frontend to guard the dashboard and show the right
  UI for the role.

Authorization rules:

| Resource | Admin | Student |
|---|---|---|
| Students / Subjects / Marks CRUD | Full access | No access |
| `GET /api/reports/student/:id` (any student) | Yes | No |
| `GET /api/reports/student/me` (own report) | - | Yes |
| `GET /api/reports/topper/class`, `/api/reports/topper/subjects` | Yes | Yes |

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
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/student_result_db?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

`MONGODB_URI` can point to a local MongoDB instance
(`mongodb://127.0.0.1:27017/student_result_db`) or a MongoDB Atlas cluster.

### 4. Start the Server

```bash
npm run dev
```

The application will run at:

```text
http://localhost:5000
```

Open this URL in the browser. You'll be redirected to the login page;
use "Sign up" to create the first admin account.

---

## Frontend

The frontend is located inside the `public` folder:

- `login.html` - log in to an existing account
- `signup.html` - create an admin or student account
- `dashboard.html` - the main dashboard, gated behind a logged-in session

Once logged in, the dashboard lets you:

- **Admin:** add students, subjects, and marks; generate any student's
  report; view/edit/delete students, subjects, and marks; view class and
  subject-wise toppers
- **Student:** view and download your own result report; view class and
  subject-wise toppers

The frontend uses plain HTML, CSS, and JavaScript. No frontend framework is
required.

---

## API Endpoints

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |

---

## Auth API

### Sign Up

```http
POST /api/auth/signup
```

Request body (student):

```json
{
  "name": "Sara Ahmed",
  "email": "sara@example.com",
  "password": "secret123",
  "role": "student",
  "roll_no": "SE-004"
}
```

Request body (admin):

```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "secret123",
  "role": "admin"
}
```

### Log In

```http
POST /api/auth/login
```

```json
{
  "email": "sara@example.com",
  "password": "secret123"
}
```

### Log Out

```http
POST /api/auth/logout
```

### Current User

```http
GET /api/auth/me
```

---

## Students API (admin only)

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

### Delete Student

```http
DELETE /api/students/:id
```

---

## Subjects API (admin only)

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

### Delete Subject

```http
DELETE /api/subjects/:id
```

---

## Marks API (admin only)

### Add Marks

```http
POST /api/marks
```

Request body:

```json
{
  "student_id": "<student object id>",
  "subject_id": "<subject object id>",
  "obtained_marks": 85
}
```

### Update Marks

```http
PUT /api/marks/:id
```

### Delete Marks

```http
DELETE /api/marks/:id
```

---

## Reports API

### Get Student Full Report (admin, any student)

```http
GET /api/reports/student/:id
```

### Get My Report (student, own report only)

```http
GET /api/reports/student/me
```

Both return:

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

## Error Handling

| Case | Status Code | Description |
|---|---|---|
| Not logged in | `401` | Missing/invalid/expired session cookie |
| Not authorized for this action | `403` | Logged in but wrong role, or a student requesting someone else's report |
| Student not found | `404` | Returned when the requested student does not exist |
| Duplicate account | `409` | Returned when signing up with an email/roll number already in use |
| Duplicate student | `409` | Returned when the same roll number or email already exists |
| Duplicate marks | `409` | Returned when marks for the same student and subject already exist |
| Missing marks | Handled in report | Subjects without marks are shown in the student report |

---

## Project Structure

```text
student-result-management-api/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── studentController.js
│   ├── subjectController.js
│   ├── marksController.js
│   └── reportController.js
├── middleware/
│   └── authMiddleware.js
├── models/
│   ├── User.js
│   ├── Student.js
│   ├── Subject.js
│   └── Marks.js
├── public/
│   ├── index.html
│   ├── login.html
│   ├── signup.html
│   ├── dashboard.html
│   ├── style.css
│   └── js/
│       ├── api.js
│       ├── auth.js
│       └── dashboard.js
├── routes/
│   ├── authRoutes.js
│   ├── studentRoutes.js
│   ├── subjectRoutes.js
│   ├── marksRoutes.js
│   └── reportRoutes.js
├── app.js
├── package.json
├── .env.example
└── README.md
```

---

## Notes

This project is intentionally kept simple, clean, and beginner-friendly. The
backend handles authentication, authorization, and the main business logic,
while the frontend provides a lightweight, role-aware interface to test the
API without requiring any additional frontend framework.
