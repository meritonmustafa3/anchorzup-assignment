# Anchorzup — text rule filter


install & run 

npm install
npm run build
npm start


App: http://localhost:3000

First boot creates `rules.db`. Production UI is whatever’s in `client/dist/` after `npm run build`.

Dev mode (two terminals)

Backend:

```bash
npm install
npm start
```

Frontend (coonnects you to  `/api` on 3000 via Vite proxy):


cd client && npm install && npm run dev


Port 5173 loads the React app during development, while :3000 will only show the complete UI after the client has been built at least once.

 API

- `GET /api/rules` — list rules
- `POST /api/rules` — add one
- `POST /api/process` — `{ "text": "..." }` → `{ segments, appliedRuleIds }`

Files to get familiar with

server.js — handles the app routes and serves the frontend
db.js — takes care of the SQLite database and saving data
runRules.js — where the matching and overlap logic happens
client/src/App.jsx — the main React UI file for the frontend
