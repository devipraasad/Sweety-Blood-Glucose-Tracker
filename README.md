# Sweety - Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking application with JWT authentication, glucose reading management, and daily/monthly reports.

## Features

- Register and sign in
- Add readings for Morning, After breakfast, After lunch, and After dinner
- Filter, edit, and delete readings
- Daily and monthly report summaries
- Responsive desktop and mobile interface
- PostgreSQL-backed storage

## Requirements

- Node.js 18 or newer
- npm
- PostgreSQL

## Backend setup

Create `backend/.env`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/sweety
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
```

Install and run:

```bash
cd backend
npm install
npm run dev
```

The API runs at `http://localhost:5000/api`.

## Frontend setup

Create `frontend/.env`:

```env
VITE_API_URL=/api
```

Install and run:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` by default.
During local development, Vite proxies `/api` to `http://localhost:5000`.

## API endpoints

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | No | Register |
| POST | `/api/auth/login` | No | Sign in |
| GET | `/api/readings` | Bearer token | Get readings, optionally filtered by `date` |
| POST | `/api/readings` | Bearer token | Add a reading |
| PUT | `/api/readings/:id` | Bearer token | Update a reading |
| DELETE | `/api/readings/:id` | Bearer token | Delete a reading |
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Bearer token | Daily report |
| GET | `/api/reports/monthly?month=YYYY-MM` | Bearer token | Monthly report |

## Production build

```bash
cd frontend
npm run build
```

The optimized frontend is generated in `frontend/dist`. Set `VITE_API_URL` to the deployed backend URL before building.

## Data rules

- Glucose values must be integers from 40 to 600.
- Reading dates cannot be in the future.
- A user may have only one reading for each date and slot.