# FocusFlow AI

Smart Study Companion with Focus Guard, AI Quiz Bot, and Content Summarizer.

## Project Structure

```
focusflow/
├── backend/          # Node.js / Express API server
│   ├── server.js         ← Entry point (Express app)
│   ├── routes/
│   │   ├── claude.js     ← /api/claude/quiz  &  /api/claude/summarize
│   │   └── history.js    ← /api/history/:sessionId  (CRUD)
│   ├── services/
│   │   └── anthropic.js  ← Claude API wrapper (callClaude, callClaudeJSON)
│   ├── .env.example      ← Copy to .env and fill in your API key
│   └── package.json
│
└── frontend/         # React + Vite
    ├── index.html
    ├── vite.config.js    ← Dev proxy → backend:3001
    └── src/
        ├── main.jsx
        ├── App.jsx           ← Layout, navigation, panel switching
        ├── App.css           ← All component styles
        ├── api.js            ← fetch wrappers for all backend routes
        ├── components/
        │   ├── FocusGuard.jsx    ← Camera, MediaPipe eye tracking, session timer
        │   ├── QuizBot.jsx       ← AI quiz generator and quiz UI
        │   ├── Summarizer.jsx    ← URL / text / PDF / doc summarizer
        │   └── SessionHistory.jsx← History list with filter/export/clear
        └── hooks/
            └── useEyeTracking.js ← MediaPipe Face Mesh hook
```

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY=sk-ant-...

npm install
npm run dev       # starts on http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev       # starts on http://localhost:5173
```

The Vite dev server proxies `/api/*` → `http://localhost:3001` automatically.

### Production build

```bash
cd frontend
npm run build     # outputs to frontend/dist/

# Serve dist/ with any static host, or mount it via Express:
# app.use(express.static('../frontend/dist'));
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Server health check |
| `POST` | `/api/claude/quiz` | Generate AI quiz (`topic`, `difficulty`, `numQuestions`, `quizType`) |
| `POST` | `/api/claude/summarize` | Summarize content (`mode`, `content`) |
| `GET` | `/api/history/:sessionId` | Fetch session history |
| `POST` | `/api/history/:sessionId` | Add a history entry |
| `DELETE` | `/api/history/:sessionId` | Clear history |

## Features

- **Focus Guard** – MediaPipe Face Mesh eye tracking, tab-switch detection, real-time focus score
- **Quiz Bot** – AI-generated MCQ/True-False quizzes at configurable difficulty
- **Summarizer** – Summarize YouTube URLs, pasted text, PDFs, or text files
- **Session History** – All sessions stored server-side (swap for DB in production)

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (required) |
| `PORT` | Backend port (default: `3001`) |
| `CORS_ORIGIN` | Frontend URL for CORS (default: `http://localhost:5173`) |
| `NODE_ENV` | `development` or `production` |
