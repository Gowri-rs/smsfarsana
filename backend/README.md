# Student Management System (Backend)

This is the backend API for the Student Management System built with Node.js, Express, and MongoDB.

## Features

- User authentication (Admin/Teacher/Student/Parent)
- Student management (CRUD)
- Teacher management
- Class management (timetable, assignments, exams)
- Attendance tracking
- Marks & grade tracking
- Fee management
- Notifications
- Reports (attendance, marks, fees)

## Getting Started

**For Windows PowerShell (default):**
```powershell
cd backend
npm install
npm run dev
```
*Or use semicolon separator:* `cd backend; npm run dev`

**For Command Prompt (cmd):**
```cmd
cd backend & npm install & npm run dev
```
*Note: `&` (single ampersand) chains commands in cmd.*

**For PowerShell 7+ or bash/git bash:**
```bash
cd backend && npm run dev
```

1. Copy `.env.example` to `.env` if needed and set your environment variables (MONGO_URI, JWT_SECRET, PORT=5000).
2. `npm install` (in backend directory)
3. `npm run dev`

Server runs on `http://localhost:5000` by default.
**Note:** If you have PowerShell 5.1 (default on Windows), use `;` instead of `&&` or run in cmd.

## API Endpoints

- `POST /api/auth/register` - register a user
- `POST /api/auth/login` - login
- `GET /api/auth/profile` - get current user profile

- `GET /api/students` - list students
- `POST /api/students` - create student
- `GET /api/students/:id` - get student details
- `PUT /api/students/:id` - update student
- `DELETE /api/students/:id` - delete student

- `GET /api/teachers/profile` - teacher profile
- `PUT /api/teachers/profile` - update teacher profile

- `GET /api/classes` - list classes
- `POST /api/classes` - create class

... (see routes in `backend/routes`)
