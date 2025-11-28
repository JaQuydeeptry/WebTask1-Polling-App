# Real-Time Polling App (MERN + Socket.IO)

This workspace contains both the backend and frontend for a real-time polling app.

## Structure

- `server.js` - Express server with Socket.IO
- `config/db.js` - Mongoose DB connection
- `models/Poll.js` - Poll schema
- `routes/pollRoutes.js` - API routes for polls
- `client/` - React frontend (Create React App)

## Quick start

1. Install and start backend:
```powershell
npm install
npm run server
```

2. Start frontend (in a new terminal):
```powershell
cd client
npm install
npm start
```

Note: Update `.env` with a valid MongoDB connection string for the backend `MONGO_URI`.

## Development tips
- To avoid CORS issues in production, configure allowed origins instead of using `*`.
- For local development, this repo uses `http://localhost:5000` as the backend URL.
