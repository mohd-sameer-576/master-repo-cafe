# Installation Guide

## Prerequisites

- **Node.js** v20+ (tested on v24.13.0)
- **npm** v10+
- **MongoDB** (Local MongoDB Community Server or MongoDB Atlas cluster)

## 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

## 2. Configure Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and set at minimum:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/master_pos
JWT_ACCESS_SECRET=replace-with-a-random-32-char-secret
JWT_REFRESH_SECRET=replace-with-another-random-32-char-secret
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=Master POS
```

## 3. Seed Initial Owner Account

```bash
cd backend
npm run seed
```

Default seeded owner credentials (override via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` env vars):
- Email: `admin@urbanroast.example.com`
- Password: `Admin@12345`

## 4. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.
