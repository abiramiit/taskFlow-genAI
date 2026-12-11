# TaskFlow AI — Smart Full-Stack Task Management System

TaskFlow AI is a production-quality MERN stack task management platform integrated with Google Gemini AI (`@google/genai`). Users can register, authenticate with JWT, manage personal tasks, monitor live productivity metrics calculated from MongoDB, and collaborate with Gemini AI for goal breakdowns, priority recommendations, description generation, and personalized task planning.

---

## Key Features

- **Authentication & Security**: User registration, login, logout, bcrypt password hashing, JWT authentication, and per-user data isolation enforced on every protected endpoint.
- **Full Task CRUD**: Create, view, edit, delete, filter, search, sort, and update task status (`Pending`, `In Progress`, `Completed`) and priority (`High`, `Medium`, `Low`) with deadlines.
- **Live Dashboard Analytics**: Real-time totals (total, completed, pending, in-progress, overdue, completion percentage), priority distribution, status overview, recent tasks, and Quick Add modal—all computed from MongoDB.
- **Generative AI Integration (`@google/genai`)**:
  - **AI Task Breakdown**: Turn a high-level goal into smaller actionable tasks with descriptions, priorities, and time estimates. Review, edit, and selectively confirm before saving.
  - **AI Priority Recommendation**: Get an AI-recommended priority level, reasoning, and completion strategy for any task.
  - **AI Description Generator**: Generate clear, editable task descriptions from a title.
  - **AI Productivity Assistant**: Personalized chat grounded in your real MongoDB task list; never mutates tasks without user confirmation.

---

## Project Folder Structure

```text
genAI/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   ├── db.js
│       │   └── env.js
│       ├── controllers/
│       │   ├── aiController.js
│       │   ├── authController.js
│       │   ├── dashboardController.js
│       │   └── taskController.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── errorMiddleware.js
│       ├── models/
│       │   ├── Task.js
│       │   └── User.js
│       ├── routes/
│       │   ├── aiRoutes.js
│       │   ├── authRoutes.js
│       │   ├── dashboardRoutes.js
│       │   └── taskRoutes.js
│       ├── services/
│       │   ├── dashboardService.js
│       │   ├── geminiService.js
│       │   └── taskService.js
│       └── utils/
│           ├── AppError.js
│           ├── generateToken.js
│           └── validators.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        ├── context/
        ├── hooks/
        ├── layouts/
        ├── pages/
        ├── services/
        └── utils/
```

---

## Prerequisites

- **Node.js** v18+ (tested on v22.x)
- **npm** v9+
- **MongoDB Atlas** cluster (or local MongoDB Community Server)
- **Google Gemini API Key**

---

## Environment Setup

### 1. MongoDB Atlas Setup
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free cluster.
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, add your IP address (or `0.0.0.0/0` for development).
4. Click **Connect → Drivers** and copy the connection string (`mongodb+srv://...`).

### 2. Google Gemini API Key Setup
1. Open [Google AI Studio](https://aistudio.google.com/).
2. Create an API key and keep it strictly in `backend/.env` (never expose it in frontend code).

### 3. Configure Environment Variables

**Backend (`backend/.env`):**
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow_ai?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret_key_at_least_32_chars
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
CLIENT_URL=http://localhost:5173
```

**Frontend (`frontend/.env`):**
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5001/api
```

---

## Installation & Running Locally

### 1. Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Start the Backend Server
```bash
cd backend
npm run dev
```
The API will run at `http://localhost:5001`.

### 3. Start the Frontend Development Server
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Production Frontend Build
```bash
cd frontend
npm run build
```

---

## REST API Endpoints

### Health
- `GET /api/health` — API health and Gemini configuration check

### Authentication
- `POST /api/auth/register` — Register a new user (`name`, `email`, `password`)
- `POST /api/auth/login` — Authenticate and receive a JWT
- `GET /api/auth/me` — Get current authenticated user profile *(Protected)*
- `PUT /api/auth/me` — Update current user's name or password *(Protected)*

### Tasks *(All Protected & User-Scoped)*
- `POST /api/tasks` — Create a task
- `POST /api/tasks/bulk` — Save multiple confirmed tasks (used after AI breakdown review)
- `GET /api/tasks` — List tasks (supports `status`, `priority`, `overdue`, `search`, `sortBy`)
- `GET /api/tasks/:id` — Get a single task by ID
- `PUT /api/tasks/:id` — Update a task
- `PATCH /api/tasks/:id/status` — Update task status
- `DELETE /api/tasks/:id` — Delete a task

### Dashboard *(Protected)*
- `GET /api/dashboard/stats` — Get real-time productivity metrics and recent tasks

### Generative AI *(Protected)*
- `POST /api/ai/breakdown` — Break down a goal into reviewable subtasks
- `POST /api/ai/priority` — Recommend priority, reasoning, and strategy
- `POST /api/ai/description` — Generate an editable task description
- `POST /api/ai/chat` — Chat with AI Productivity Assistant grounded in your tasks
