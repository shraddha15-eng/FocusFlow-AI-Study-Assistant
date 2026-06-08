// src/api.js
// All backend calls go through here.

const BASE = '/api';

// async function request(path, options = {}) {
//   const res = await fetch(`${BASE}${path}`, {
//     headers: { 'Content-Type': 'application/json', ...options.headers },
//     ...options,
//   });
//   const data = await res.json();
//   if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
//   return data;
// }

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  // 1. Check if the server returned an error code FIRST
  if (!res.ok) {
    // Read the error as text instead of crashing on .json()
    const errorText = await res.text(); 
    throw new Error(`Server Error (${res.status}): ${errorText}`);
  }

  // 2. Only parse as JSON if the server responded with a success code (200-299)
  const data = await res.json();
  return data;
}


// ── Quiz ─────────────────────────────────────────────────
export function generateQuiz({ topic, difficulty, numQuestions, quizType }) {
  return request('/claude/quiz', {
    method: 'POST',
    body: JSON.stringify({ topic, difficulty, numQuestions, quizType }),
  });
}

// ── Summarize ─────────────────────────────────────────────
export function summarize({ mode, content }) {
  return request('/claude/summarize', {
    method: 'POST',
    body: JSON.stringify({ mode, content }),
  });
}

// ── History ───────────────────────────────────────────────
export function fetchHistory(sessionId) {
  return request(`/history/${sessionId}`);
}

export function addHistoryEntry(sessionId, entry) {
  return request(`/history/${sessionId}`, {
    method: 'POST',
    body: JSON.stringify(entry),
  });
}

export function clearHistory(sessionId) {
  return request(`/history/${sessionId}`, { method: 'DELETE' });
}
