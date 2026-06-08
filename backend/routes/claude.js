// routes/claude.js
// Handles all AI-powered endpoints: quiz generation and content summarization

import { Router } from 'express';
import  { SummarizeYTvideo, SummarizeText, GenerateQuiz }  from '../services/geminiAPI.js';


const router = Router();

// ── POST /api/claude/quiz ─────────────────────────────────
// Body: { topic, difficulty, numQuestions, quizType }
router.post('/quiz', async (req, res, next) => {
  try {
    const {
      topic,
      difficulty = 'Easy',
      numQuestions = 5,
      quizType = 'MCQ',
    } = req.body;

    if (!topic || typeof topic !== 'string' || !topic.trim()) {
      return res.status(400).json({ error: 'topic is required.' });
    }
    if (numQuestions < 1 || numQuestions > 20) {
      return res.status(400).json({ error: 'numQuestions must be between 1 and 20.' });
    }

    const isTF = quizType === 'True/False';
    const prompt = `Create a ${difficulty} difficulty ${isTF ? 'True/False' : 'multiple choice'} quiz about: "${topic.trim()}".
Generate exactly ${numQuestions} questions.
${isTF
  ? 'Each question has options: ["True","False"]'
  : 'Each question has exactly 4 distinct answer options labeled A) B) C) D)'
}
Return JSON only:
{"topic":"${topic.trim()}","questions":[{"question":"...","options":["...","...","...","..."],"correct":0,"explanation":"Brief explanation of the correct answer in 1-2 sentences."}]}
"correct" is the 0-based index of the correct option. No extra text outside the JSON.`;

    const data = await GenerateQuiz(prompt);
    res.json(data);
  } 
  catch (err) 
  {
    next(err);
  }
  
});

// ── POST /api/claude/summarize ────────────────────────────
// Body: { mode, content }
// mode: 'url' | 'text' | 'pdf' | 'doc'
// content: the text/url to summarize
router.post('/summarize', async (req, res, next) => {
  try {
    const { mode, content } = req.body;

    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ error: 'content is required.' });
    }
    if (!['url', 'text', 'pdf', 'doc'].includes(mode)) {
      return res.status(400).json({ error: 'mode must be one of: url, text, pdf, doc.' });
    }

    let userContent;
    if (mode === 'url') {
      const data=await SummarizeYTvideo(content.trim());
      return res.send(data);
    } 
    else {
      const modeLabels = { text: 'text', pdf: 'PDF content', doc: 'document' };
      userContent = `Summarize the following ${modeLabels[mode]}:\n\n${content.trim()}`;
    }
    const prompt = `${userContent}
Return JSON only:
{"title":"Concise title","overview":"3-4 sentence overview of main content","keyPoints":["point 1","point 2","point 3","point 4","point 5","point 6"],"topics":["tag1","tag2","tag3","tag4","tag5"]}`;

    const data = await SummarizeText(prompt);
    return res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
