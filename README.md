# ClassBoard

ClassBoard is a full-stack discussion board for school classes and assignments. Each class has its own space for general discussion plus assignment-specific Q&A threads.

## Stack
- Frontend: React + Tailwind (Vite)
- Backend: Node.js + Express
- Database: PostgreSQL
- Auth: JWT

## Project Structure
- `client` React app
- `server` Express API
- `server/sql/schema.sql` database schema
- `server/sql/seed.sql` example seed data

## Local Setup

### 1) Database
Create a database named `classboard` and run the schema + seed:

```bash
psql -d classboard -f server/sql/schema.sql
psql -d classboard -f server/sql/seed.sql
```

Seeded users use password: `password`

### 2) Backend
Create `server/.env` from the example:

```bash
cp server/.env.example server/.env
```

Install and run:

```bash
cd server
npm install
npm run dev
```

API runs on `http://localhost:4000`.

### 3) Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## API Routes (REST)

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Classes
- `GET /api/classes`
- `POST /api/classes`
- `POST /api/classes/join`
- `GET /api/classes/:id`
- `GET /api/classes/:id/posts?sort=new|top`
- `POST /api/classes/:id/posts`
- `GET /api/classes/:id/assignments`
- `POST /api/classes/:id/assignments`
- `GET /api/classes/:id/search?query=...`

### Assignments
- `GET /api/assignments/:id`
- `GET /api/assignments/:id/posts`
- `POST /api/assignments/:id/posts`

### Posts & Comments
- `GET /api/posts/:id/comments`
- `POST /api/posts/:id/comments`

### Votes
- `POST /api/votes`

### Notifications
- `GET /api/notifications`
- `POST /api/notifications/read`

## Notes
- Posts and comments accept Markdown.
- Comments support nesting via `parent_comment_id`.
- Simple upvote system stored in `votes`.
- Notifications fire when someone replies to your comment.
