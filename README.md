# MyBooks — Full-Stack CRUD Web Application

A full-stack personal book collection web application where authenticated users can create, view, search, filter, sort, edit, and delete their own books.

## Features

- **Authentication & Authorization**: Email/password sign-in and registration powered by Auth.js (`@auth/express`) with `bcryptjs` password hashing and JWT sessions.
- **Protected Routes & Ownership**: Unauthenticated users are redirected to `/signin`. Protected API routes return `401 Unauthorized`, and users can only access or modify their own records (`403 Forbidden` / `404 Not Found` otherwise).
- **Full CRUD**: Create, read (list + detail view), update (pre-filled form), and delete (with confirmation dialog) books.
- **List Controls**: Pagination, search (title, author, genre), filtering (by reading status and genre), and sorting (newest, oldest, title A–Z, highest rated).
- **Validation & Error Handling**: Client-side form validation and server-side Zod validation with consistent `{ "error": "message" }` responses.
- **Responsive UI**: Dark-themed responsive layout built with React and React Router.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, React Router |
| Backend | Node.js, Express 4, TypeScript, Zod |
| Database | PostgreSQL |
| ORM | Prisma 6 |
| Authentication | Auth.js (`@auth/express`) + `bcryptjs` |
| Code Quality | ESLint / Oxlint + Prettier |

## Prerequisites

- **Node.js** v18+ and **npm**
- **PostgreSQL** (local instance or a cloud database such as Neon)

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/oscarperezz/CRUDbooks.git
   cd CRUDbooks
   ```

2. **Install dependencies** (root, server, and client)
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

## Environment Variables

Copy `.env.example` into `server/.env` and fill in your values:

```bash
cp .env.example server/.env
```

Required variables in `server/.env`:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Express server port | `3001` |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/mybooks?schema=public` |
| `AUTH_SECRET` | Random secret for Auth.js (`openssl rand -base64 32`) | `<random-secret>` |
| `AUTH_URL` | Base URL for Auth.js routes | `http://localhost:3001/auth` |

## Database Setup & Seeding

Run Prisma migrations and seed the demo account + sample books:

```bash
cd server
npx prisma migrate dev
npx prisma db seed
cd ..
```

**Demo account credentials:**
- **Email:** `demo@mybooks.com`
- **Password:** `password123`

## Running the Application

Start both the Express server (`http://localhost:3001`) and the React frontend (`http://localhost:5173`) from the project root:

```bash
npm run dev
```

Other useful scripts:
```bash
npm run build    # Type-check and build server and client
npm run lint     # Run linter on server and client
npm run format   # Format code with Prettier
```

## API Endpoints

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| `GET`/`POST` | `/auth/*` | Auth.js routes (`csrf`, `session`, `callback/credentials`, `signout`) | No |
| `POST` | `/api/register` | Register a new user (`name`, `email`, `password`) | No |
| `GET` | `/api/health` | Server health check | No |
| `GET` | `/api/books` | List current user's books (`page`, `limit`, `search`, `status`, `genre`, `sortBy`, `order`) | Yes |
| `GET` | `/api/books/:id` | Get a single book by ID | Yes |
| `POST` | `/api/books` | Create a new book | Yes |
| `PUT` | `/api/books/:id` | Update an existing book | Yes |
| `DELETE` | `/api/books/:id` | Delete a book | Yes |
