# TaskDance: Task Management Tool

A MERN task manager (React, Node.js/Express, MongoDB) with CRUD, search, status filters, priorities, due dates, overdue flags, a progress bar and a kinetic-typography UI where task titles dance on hover and fall when completed.

## Structure (layered design)

- `backend/models`: data layer (Mongoose schema)
- `backend/controllers`: logic layer (CRUD, search, stats)
- `backend/routes`: URL mapping
- `frontend/src`: interface layer (`api.js` talks to the backend, `App.jsx` and `Dance.jsx` render the UI)

## Setup

Requirements: Node.js 18+ and MongoDB running locally (or a MongoDB Atlas URI).

```bash
# Terminal 1: backend
cd backend
cp .env.example .env     # edit MONGO_URI if needed
npm install
npm start                # http://localhost:5000

# Terminal 2: frontend
cd frontend
npm install
npm run dev              # http://localhost:5173
```

## Usage

- Add a task with title, notes, priority and due date.
- Click the status button to cycle To do, In progress, Done.
- Use Edit and Delete on each task; search and filter above the list.

## API

`GET /api/tasks?q=&status=` | `POST /api/tasks` | `PUT /api/tasks/:id` | `DELETE /api/tasks/:id` | `GET /api/tasks/stats`

<!-- final project of software development  -->
