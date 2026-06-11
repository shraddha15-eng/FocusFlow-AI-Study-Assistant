// src/api.js
// All backend calls go through here.
import axios from 'axios';


const api=axios.create({
  baseURL: '/api',
});


// ── Quiz ─────────────────────────────────────────────────
export async function generateQuiz({ topic, difficulty, numQuestions, quizType }){
  try{
    const response = await api.post(
      '/claude/quiz',
      { topic, difficulty, numQuestions, quizType }
    );
    return response.data;
  }
  catch(error){
    throw error;
  }
}



// ── Summarize ─────────────────────────────────────────────
export async function summarize({ mode, content }){
  try{
    const response= await api.post(
      '/claude/summarize',
      {mode,content}
    );
    return response.data;
  }
  catch(error){
    throw error;
  }
}

// ── History ───────────────────────────────────────────────

export async function fetchHistory(sessionId){
  try{
    const response = await api.get(`/history/${sessionId}`);
    return response.data;
  }
  catch(error){
      throw error;
  }
}


export async function addHistoryEntry(sessionId, entry){
  try{
    const response = await api.post(`/history/${sessionId}`, entry);
    return response.data;
  }
  catch(error){
    throw error;
  }
}

export async function clearHistory(sessionId) {
  try{
    const response = await api.delete(`/history/${sessionId}`);
    return response.data;
  }
  catch(error){
    throw error;
  }
}
