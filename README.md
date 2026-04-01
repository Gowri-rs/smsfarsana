# Student Management System (MERN)

This repository contains a full-stack Student Management System built with **MongoDB**, **Express**, **React**, and **Node.js**.

## Project Structure

- `backend/` - Express API server (MVC structure)
- `frontend/` - React UI (Vite)

## Getting Started

### 1) Backend

1. Navigate to the backend folder:

```bash
cd backend
```

2. Copy `.env.example` to `.env` and configure your MongoDB URI:

```bash
cp .env.example .env
```

3. Install dependencies and start the server:

```bash
npm install
npm run dev
```

The backend will run on `http://localhost:5000`.

### 2) Frontend

1. Navigate to the frontend folder:

```bash
cd frontend
```

2. Install dependencies and start the development server:

```bash
npm install
npm run dev
```

The frontend will run on `http://localhost:3000` and proxy API requests to the backend.

## Features Implemented

- Authentication (Admin/Teacher/Student/Parent)
- Role-based dashboards
- Student management (CRUD)
- Teacher profiles
- Class management (timetable, assignments, exams)
- Attendance tracking
- Marks & grades
- Fee tracking
- Notifications
- Reports

## Notes

- The system uses JWT authentication and role-based authorization.
- The frontend is a starter UI; feel free to extend UI components and add forms for CRUD operations.
- Backend is built in an MVC style, with separate controllers, routes, models, and middleware.


---

If you want to extend the system (e.g., integrate a real payment gateway or rich assignment uploads), the current structure provides a solid foundation.
