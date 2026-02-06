# Lead Sync + Notes System

A full-stack Lead Management app built with React and Node.js that lets you add notes to leads, generate AI summaries (≤ 20 words), and persist data using SQLite.

🔗 **Live Demo:** https://lead-sync-notes.vercel.app

---

## Overview

- Fetches leads from a public fake API
- Allows adding notes to each lead
- Generates an AI summary (≤ 20 words)
- Persists data using SQLite

---

## Why this project?

This project was built to demonstrate:
- Full-stack development (React + Node.js)
- REST API design and backend integration
- Data persistence with SQLite
- Practical AI usage for summarization
- Clear, explainable architecture for interviews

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

## High-Level Architecture

Client (React)
→ Backend API (Node.js + Express)
→ SQLite Database
→ AI Summary Service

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
---

## Future Improvements

- Authentication + user profiles (so notes are per user)
- Search / filter / sort leads + pagination
- Better validation + error handling + loading states
- Rate limiting + basic security (CORS rules, input sanitization)
- Replace SQLite with Postgres (production-ready)
- Deploy backend separately + use environment-based config
