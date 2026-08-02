# FocusFlow AI

An AI-powered study companion that helps students stay focused, generate quizzes, summarize study material, and track study sessions.

## Features

### Focus Guard
- Real-time eye tracking using MediaPipe Face Mesh
- Detects tab switching and distractions
- Calculates a live focus score
- Session timer

### AI Quiz Bot
- Generates quizzes using Claude AI
- Supports MCQ and True/False questions
- Adjustable difficulty levels
- Instant feedback

### AI Content Summarizer
- Summarizes:
  - Text
  - PDFs
  - YouTube URLs
  - Documents
- Produces concise study notes

### Session History
- Stores study sessions
- View previous sessions
- Filter history
- Export or clear history

---
### Screenshots

(Focus Guard Screenshot)
![Home](frontend/images/home.jpeg)

(Quizbot Screenshot)
![Quiz Bot](frontend/images/quiz.jpeg)

(Summarizer Screenshot)
![Summarizer](frontend/images/summarizer.jpeg)

(History Screenshot)
![History](frontend/images/history.jpeg)

## Tech Stack

### Frontend
- React
- Vite
- CSS

### Backend
- Node.js
- Express.js

### AI
- Anthropic Claude API

### Computer Vision
- MediaPipe Face Mesh

---

## Project Structure

```
FocusFlow-AI
│
├── backend
│   ├── routes
│   ├── services
│   ├── server.js
│   └── package.json
│
├── frontend
│   ├── src
│   ├── components
│   ├── hooks
│   └── package.json
│
└── README.md
```

---

## Installation

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

Create a `.env` file inside the backend folder.

```
ANTHROPIC_API_KEY=your_api_key
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | /health | Health Check |
| POST | /api/claude/quiz | Generate Quiz |
| POST | /api/claude/summarize | Summarize Content |
| GET | /api/history/:sessionId | Get History |
| POST | /api/history/:sessionId | Save History |
| DELETE | /api/history/:sessionId | Delete History |

---

## Future Improvements

- User authentication
- Cloud database integration
- Performance analytics dashboard
- Mobile-friendly interface
- Gamification and study streaks

---

## Author

Shraddha Pal