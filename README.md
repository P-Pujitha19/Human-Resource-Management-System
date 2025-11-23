# HRMS — Human Resource Management System (Fullstack)

This repo contains a minimal but functional HRMS:
- Backend: Node.js + Express + Sequelize (MySQL)
- Frontend: React

Features:
- Organisation registration & admin user creation
- Email/password authentication with JWT
- CRUD for Employees and Teams
- Many-to-many employee ↔ team assignments
- Audit logging for key actions (logs table)
- Seed script to create sample data

## Quick start (local, without Docker)

### Backend
1. Install MySQL and create a database (e.g., hrms_db).
2. Copy backend/.env.example to backend/.env and update values.
3. From `backend/`:
   ```
   npm install
   node src/seed/seed.js   # creates sample org + admin + employees + teams
   npm run dev
   ```
   Backend runs on `http://localhost:5000`.

### Frontend
1. From `frontend/`:
   ```
   npm install
   cp .env.example .env
   npm start
   ```
   Frontend runs on `http://localhost:3000`.

Default seeded admin credentials:
- email: admin@acme.com
- password: Password123

## With Docker (optional)
From `backend/` directory:
```
docker-compose up --build
```
This will bring up a MySQL container and backend container (backend expects to run migrations/seed manually or via scripts).

## Notes & next steps
- Use migrations instead of sync() for production.
- For production, store JWT in httpOnly secure cookies and add CSRF protection.
- Add role-based access control if you want multiple user roles.
- Add tests (jest + supertest) and CI pipeline.
