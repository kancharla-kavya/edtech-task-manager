# EdTech Learning Task Manager

A full-stack application for managing learning tasks with role-based access control for students and teachers.

## Features

- **Role-Based Access**: Students and teachers with different permissions
- **JWT Authentication**: Secure login/signup with token-based auth
- **Task Management**: Create, read, update, delete learning tasks
- **Progress Tracking**: Track task progress (not-started, in-progress, completed)
- **Teacher-Student Relationship**: Teachers oversee their students' tasks

## Tech Stack

- **Frontend**: React, Axios, React Router
- **Backend**: Node.js, Express, MongoDB, Mongoose
- **Authentication**: JWT, bcrypt
- **Validation**: Joi

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup
1. Navigate to server directory:
   ```bash
   cd server