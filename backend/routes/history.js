// routes/history.js
// In-memory session history store.
// In production, replace with a database (MongoDB, PostgreSQL, etc.)

import { Router } from 'express';

const router = Router();

// Simple in-memory store keyed by a client-supplied session ID
// Structure: Map<sessionId, HistoryEntry[]>
const store = new Map();
const MAX_ENTRIES = 100;

function getStore(sessionId) {
  if (!store.has(sessionId)) store.set(sessionId, []);
  return store.get(sessionId);
}

// ── GET /api/history/:sessionId ───────────────────────────
router.get('/:sessionId', (req, res) => {
  const history = getStore(req.params.sessionId);
  res.json({ history });
});

// ── POST /api/history/:sessionId ─────────────────────────
// Body: { type, title, meta, score?, date }
router.post('/:sessionId', (req, res) => {
  const { type, title, meta, score, date } = req.body;

  if (!type || !title) {
    return res.status(400).json({ error: 'type and title are required.' });
  }

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    title,
    meta: meta || '',
    score: score || null,
    date: date || new Date().toLocaleDateString(),
    ts: Date.now(),
  };

  const history = getStore(req.params.sessionId);
  history.unshift(entry);

  // Cap history length
  if (history.length > MAX_ENTRIES) history.splice(MAX_ENTRIES);

  res.status(201).json({ entry });
});

// ── DELETE /api/history/:sessionId ───────────────────────
router.delete('/:sessionId', (req, res) => {
  store.set(req.params.sessionId, []);
  res.json({ message: 'History cleared.' });
});

export default router;
