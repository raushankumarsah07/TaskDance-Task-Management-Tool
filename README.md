# TaskDance: Task Management Tool

A MERN task manager (React, Node.js/Express, MongoDB) with account registration and sign-in, MongoDB-backed sessions, private per-user tasks, CRUD, search, status filters, priorities, due dates, overdue flags, progress tracking, and kinetic typography.

## Structure (layered design)

- `backend/models`: data layer (Mongoose schemas for users and tasks)
- `backend/controllers`: logic layer (CRUD, search, stats)
- `backend/routes`: URL mapping for authentication and task endpoints
- `frontend/src`: interface layer (`api.js` talks to the backend, `AuthScreen.jsx` handles sign-in and registration, and `Dashboard.jsx` renders tasks)

## Setup

Requirements: Node.js 18+ and MongoDB running locally (or a MongoDB Atlas URI).

```bash
# Terminal 1: backend
cd backend
cp .env.example .env     # edit MONGO_URI and SESSION_SECRET
# Set SESSION_SECRET to a private random value (for example: openssl rand -hex 32)
npm install
npm start                # http://localhost:5001

# Terminal 2: frontend
cd frontend
npm install
npm run dev              # http://localhost:5173
```

## Usage

- Create an account or sign in before accessing your workspace.
- Accounts with no existing tasks start with twelve editable sample tasks across all statuses and priority levels. Existing tasks are preserved, and deleting the samples will not cause them to be recreated.
- The first registered account adopts existing unowned tasks; new tasks belong to their creator.
- Add a task with title, notes, priority and due date.
- Click the status button to cycle To do, In progress, Done.
- Use Edit and Delete on each task; search and filter above the list.

## Sample task data

To add or refresh twelve sample tasks in a local account, run this from the `backend` directory:

```bash
SEED_EMAIL=you@example.com npm run seed:tasks
```

The script only connects to a local MongoDB instance, preserves all existing tasks, and is safe to rerun. Sample tasks include due-today, upcoming, overdue, and no-due-date examples.

## API

Authentication: `POST /api/auth/signup` | `POST /api/auth/login` | `POST /api/auth/logout` | `GET /api/auth/me`

Tasks (signed-in sessions required): `GET /api/tasks?q=&status=` | `POST /api/tasks` | `PUT /api/tasks/:id` | `DELETE /api/tasks/:id` | `GET /api/tasks/stats`

## How it works

The React frontend sends requests through `frontend/src/api.js` to the Express backend. Routes direct authentication and task requests to controllers, which use Mongoose models to interact with MongoDB. MongoDB-backed sessions support sign-in, and tasks are private to each user.
