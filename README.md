# LawFlow AI — Software Re-engineering (SESE4143) term project

LawFlow AI gives people in Pakistan a structured first step when they face a legal problem.
This repository holds the simple Version 1.0 (no AI) that the course re-engineers into Version 2.0.

Jira project: SREE_Project (key `FYP`). Every commit message starts with its Jira key, for example `FYP-3: Add user registration`.

## Layout

| Folder | Stack |
| --- | --- |
| `backend/` | Node.js 22, Express 5, MongoDB (Mongoose 9), JWT, bcrypt |
| `frontend/` | React 19, Vite, React Router 7 |

## Run locally

```bash
# MongoDB must be running on mongodb://127.0.0.1:27017
cd backend && cp .env.example .env && npm install && npm run dev     # http://localhost:5000
cd frontend && cp .env.example .env && npm install && npm run dev    # http://localhost:5173
```

## Tests

```bash
cd backend && npm test      # Jest + Supertest (uses the local MongoDB)
cd frontend && npm test     # Vitest
```
