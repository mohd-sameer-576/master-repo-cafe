# Deployment Guide

Each client should have an independent frontend, backend, and MongoDB database.

## 1. Database (MongoDB Atlas)

1. Create a dedicated project/cluster in MongoDB Atlas.
2. Create a database user with read/write permissions only for that client's database.
3. Copy the connection string into `MONGO_URI` in the backend host environment.

## 2. Backend (Render / Railway / VPS)

- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Required Environment Variables**:
  - `NODE_ENV=production`
  - `PORT=5000`
  - `MONGO_URI=<client-atlas-uri>`
  - `JWT_ACCESS_SECRET=<strong-random-string>`
  - `JWT_REFRESH_SECRET=<strong-random-string>`
  - `CLIENT_URL=https://<client-frontend-domain>`
  - `FRONTEND_URL=https://<client-frontend-domain>`
- Ensure HTTPS is enabled so `Secure` HttpOnly cookies are transmitted properly.

## 3. Frontend (Vercel / Netlify)

- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_URL=https://<client-backend-domain>/api`
  - `VITE_SOCKET_URL=https://<client-backend-domain>`
  - `VITE_APP_NAME=<Client Business Name>`
