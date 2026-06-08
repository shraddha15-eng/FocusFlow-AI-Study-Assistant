// routes/claude.js
// Handles all AI-powered endpoints: quiz generation and content summarization

import { Router } from 'express';
import { callClaudeJSON } from '../services/anthropic.js';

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

    const data = await callClaudeJSON(prompt, 2000);

    // dummy data for testing without API calls
//     const data={
//   "topic": "photosynthesis",
//   "questions": [
//     {
//       "question": "What is the primary pigment in plants responsible for capturing light energy during photosynthesis?",
//       "options": ["A) Carotenoid", "B) Chlorophyll", "C) Anthocyanin", "D) Xanthophyll"],
//       "correct": 1,
//       "explanation": "Chlorophyll is the main photosynthetic pigment found in chloroplasts that absorbs red and blue light to drive the light-dependent reactions."
//     },
//     {
//       "question": "Which of the following is the overall balanced equation for photosynthesis?",
//       "options": [
//         "A) 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂",
//         "B) C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O",
//         "C) 6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O",
//         "D) 6O₂ + 6H₂O → C₆H₁₂O₆ + 6CO₂"
//       ],
//       "correct": 2,
//       "explanation": "The complete balanced equation is 6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O, accounting for water as both a reactant and product."
//     },
//     {
//       "question": "In which part of the chloroplast do the light-dependent reactions take place?",
//       "options": ["A) Stroma", "B) Outer membrane", "C) Thylakoid membrane", "D) Intermembrane space"],
//       "correct": 2,
//       "explanation": "The light-dependent reactions occur in the thylakoid membranes, where photosystems I and II capture light energy to produce ATP and NADPH."
//     },
//     {
//       "question": "What is the name of the cycle in photosynthesis where CO₂ is fixed into organic molecules?",
//       "options": ["A) Krebs cycle", "B) Calvin cycle", "C) Nitrogen cycle", "D) Urea cycle"],
//       "correct": 1,
//       "explanation": "The Calvin cycle (light-independent reactions) takes place in the stroma and uses ATP and NADPH to convert CO₂ into glucose."
//     },
//     {
//       "question": "Which gas is released as a byproduct of the light-dependent reactions in photosynthesis?",
//       "options": ["A) Carbon dioxide", "B) Nitrogen", "C) Hydrogen", "D) Oxygen"],
//       "correct": 3,
//       "explanation": "Oxygen is released as a byproduct when water molecules are split (photolysis) during the light-dependent reactions in the thylakoid."
//     }
//   ]
// };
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
      userContent = `Summarize this YouTube video. URL: ${content.trim()}\n\nNote: Generate a comprehensive educational summary based on what would likely be in a video at this URL. If it's a known video/topic, summarize accurately.`;
    } else {
      const modeLabels = { text: 'text', pdf: 'PDF content', doc: 'document' };
      userContent = `Summarize the following ${modeLabels[mode]}:\n\n${content.trim()}`;
    }

    const prompt = `${userContent}

Return JSON only:
{"title":"Concise title","overview":"3-4 sentence overview of main content","keyPoints":["point 1","point 2","point 3","point 4","point 5","point 6"],"topics":["tag1","tag2","tag3","tag4","tag5"]}`;

    // const data = await callClaudeJSON(prompt, 1500);

    const data={
  "title": "The G20: Global Economic Forum for Cooperation and Sustainable Development",
  "overview": "The G20 is the premier intergovernmental forum representing 85% of global GDP and two-thirds of the world's population, established in 1999 and elevated to Heads of State level in 2008. It brings together 19 nations plus the EU and AU to address global challenges through both a Finance Track and a Sherpa Track. While influential in shaping international economic and developmental policy, it faces challenges in coordinating diverse political and economic interests. Its continued relevance depends on balancing its broad agenda with core economic goals and collaborating with institutions like the IMF, World Bank, and WHO.",
  "keyPoints": [
    "Founded in 1999 post-Asian financial crisis; elevated to Heads of State level after the 2008 global financial crisis",
    "Membership includes 19 countries, the EU, and the AU, representing both developed and emerging economies",
    "Finance Track addresses fiscal policy, taxation, and international financial architecture",
    "Sherpa Track covers climate change, agriculture, digital infrastructure, and women's empowerment",
    "India's G20 presidency championed inclusive growth and successfully integrated the African Union into the forum",
    "Key challenges include policy coordination across diverse geopolitical interests and avoiding agenda overreach"
  ],
  "topics": ["Global Governance", "Economic Cooperation", "Sustainable Development", "Climate Change", "Financial Stability"]
};
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
