 # Smart Study Planner

## Project Overview

Smart Study Planner is a MERN Stack web application designed to help students organize their study schedules, set reminders, and track their daily learning progress.

Students can register, log in, create study sessions, manage their schedules, and monitor their completed study activities.

Each student can access only their own study sessions through secure authentication.

## Technologies Used

### Frontend
- React.js
- React Router DOM
- HTML5
- CSS3
- JavaScript
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Authentication and Security
- JSON Web Token (JWT)
- bcryptjs
- dotenv

### API Testing
- Postman

## Features

- User Registration and Login
- Secure Password Hashing
- JWT Authentication
- Add, View, Edit and Delete Study Sessions
- Mark Sessions as Completed or Pending
- Today's Study Schedule
- Due Now and Overdue Reminders
- Daily Progress Summary
- User-Specific Study Session Management
- Protected Dashboard

## Project Structure

```text
Smart-Study-Planner/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── SessionForm.js
│   │   │   └── SessionList.js
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Login.js
│   │   │   └── Register.js
│   │   ├── service/
│   │   │   └── apiService.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
├── server/
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- MongoDB
- VS Code
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/harshithadhanalakshmi28-png/Capstone-Project-Part-1.git
cd Capstone-Project-Part-1
```

### 2. Backend Setup

Open a terminal and navigate to the server folder:

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm start
```

Backend URL:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal in the project folder and navigate to the client folder:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder and add:

```env
REACT_APP_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm start
```

Frontend URL:

`http://localhost:3000`

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret key used for JWT authentication |

### Frontend

| Variable | Description |
|---|---|
| REACT_APP_API_URL | Backend API URL |

**Important:** Do not upload actual `.env` files or secret values to GitHub. Use `.env.example` to show the required variable names.

## API Documentation

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login an existing user |

### Study Session APIs

All study session endpoints require JWT authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/sessions` | Add a study session |
| GET | `/sessions` | Get all sessions belonging to the logged-in user |
| GET | `/sessions/:id` | Get a single study session |
| PUT | `/sessions/:id` | Update a study session |
| DELETE | `/sessions/:id` | Delete a study session |
| PATCH | `/sessions/:id/status` | Update session status |

### Dashboard APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/today` | Get today's study sessions |
| GET | `/dashboard/progress` | Get daily study progress |

### Authentication Header

Protected API requests require a JWT token in the Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Testing

The application APIs were tested using Postman.

The following functionalities were tested:

- User Registration
- User Login
- JWT Authentication
- Adding Study Sessions
- Viewing Study Sessions
- Updating Study Sessions
- Deleting Study Sessions
- Updating Session Status
- Today's Study Schedule
- Daily Progress Summary
- User-Specific Data Access

### Test Login

A test account can be created through the Register page.

Use the registered email and password to log in.

## AI Tools and Responsible Practices

ChatGPT was used as an AI assistance tool during application development.

### Sample AI Prompts

**1. Application Development**

Prompt:

"Help me develop a Smart Study Planner using the MERN Stack with user registration, login, study session management, and a dashboard."

How the output was checked:

The generated implementation was reviewed and tested by running the frontend and backend applications.

**2. Backend Debugging**

Prompt:

"Help me debug the Express.js and MongoDB backend API and identify errors in the authentication and study session operations."

How the output was checked:

The suggested corrections were reviewed and tested using Postman.

**3. Frontend and Backend Integration**

Prompt:

"Help me connect my React frontend with the Express backend using Axios and display study session data from MongoDB."

How the output was checked:

The integration was tested by logging in, creating study sessions, viewing the dashboard, and updating session information.

### Responsible AI Usage

- AI-generated code was reviewed before implementation.
- Suggested solutions were tested rather than accepted without verification.
- Errors were corrected through debugging and repeated testing.
- The final application functionality was checked manually.


## Screenshots

### 1. Login Page
![Login Page](screenshots/login.webp)

### 2. Registration Page
![Registration Page](screenshots/register.webp)

### 3. Dashboard
![Dashboard](screenshots/dashboard.webp)

### 4. Add Study Session
![Add Study Session](screenshots/add-session.webp)

### 5. Today's Study Schedule
![Today's Study Schedule](screenshots/today-schedule.webp)

### 6. Daily Progress Summary
![Daily Progress Summary](screenshots/daily-progress.webp)
## Project Submission

- **GitHub Repository:** https://github.com/harshithadhanalakshmi28-png/Capstone-Project-Part-1
- **Live Application:** To be added after deployment.