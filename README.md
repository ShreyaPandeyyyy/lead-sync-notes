# Lead Sync + Notes System

A small full-stack application that:

- Fetches leads from a public fake API
- Allows adding notes to each lead
- Generates an AI summary (≤ 20 words)
- Persists data using SQLite

---

## Tech Stack

- Frontend: React (Vite)
- Backend: Node.js + Express
- Database: SQLite (better-sqlite3)

---

## Project Structure

```txt
lead-sync-notes/
│
├── client/      → React frontend
├── server/      → Node + Express backend
└── README.md
```

---

## How to Run Locally

```bash
# Step 1 — Go to project folder
cd lead-sync-notes

# Step 2 — Start Backend (Terminal 1)
cd server
npm install
node index.js
# Runs at http://localhost:5000

# Step 3 — Start Frontend (Terminal 2)
cd ../client
npm install
npm run dev
# Runs at http://localhost:5173
```

---

## Features

- Fetch leads from https://jsonplaceholder.typicode.com/users
- Display name, email, phone
- Add notes to each lead
- Save notes in SQLite database
- Generate summary (max 20 words)
- Summary shown in table
- Data persists after refresh

---

## API Endpoints

```txt
GET    /api/leads
GET    /api/leads/:id/note
POST   /api/leads/:id/note
POST   /api/leads/:id/generate-summary
```

---

## Application Flow

```txt
Fake API → Backend → SQLite DB
                     ↓
                  React UI
                     ↓
            Notes + Summary
                     ↓
            Persist after refresh
```
