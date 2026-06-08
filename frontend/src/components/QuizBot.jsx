// src/components/QuizBot.jsx
import { useState, useRef } from 'react';
import { generateQuiz } from '../api.js';
import { addHistoryEntry } from '../api.js';
import "../styles/QuizBot.css";

const SESSION_ID = 'focusflow-user';

const DIFF_OPTIONS = ['Easy', 'Medium', 'Hard'];
const NUM_OPTIONS = [3, 5, 8];
const TYPE_OPTIONS = ['MCQ', 'True/False'];
const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizBot({ initialTopic = '' }) {
  const [topic, setTopic] = useState(initialTopic);
  const [diff, setDiff] = useState('Easy');
  const [num, setNum] = useState(5);
  const [type, setType] = useState('MCQ');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [quizData, setQuizData] = useState(null);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null); // null | { selected, correct }
  const topicRef = useRef();

  async function handleGenerate() {
    if (!topic.trim()) { topicRef.current?.focus(); return; }
    setError(''); setLoading(true); setQuizData(null); setCurrent(0); setScore(0); setAnswered(null);
    try {
      const data = await generateQuiz({ topic: topic.trim(), difficulty: diff, numQuestions: num, quizType: type });
      setQuizData(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleAnswer(idx) {
    if (answered) return;
    const q = quizData.questions[current];
    const isCorrect = idx === q.correct;
    if (isCorrect) setScore(s => s + 1);
    setAnswered({ selected: idx, correct: q.correct });
  }

  async function nextQuestion() {
    if (current + 1 >= quizData.questions.length) {
      const total = quizData.questions.length;
      const finalScore = score + (answered?.selected === answered?.correct ? 0 : 0);
      // score already tracked via state
      try {
        await addHistoryEntry(SESSION_ID, {
          type: 'quiz', title: `Quiz: ${quizData.topic}`,
          meta: `${diff} · ${total} questions`,
          score: `${score}/${total}`,
        });
      } catch (e) {}
    }
    setCurrent(c => c + 1);
    setAnswered(null);
  }

  function retry() { setCurrent(0); setScore(0); setAnswered(null); }

  // ── Setup UI ──────────────────────────────────────────
  const setupView = (
    <div>
      <div className="topic-area">
        <div>
          <label className="form-label">What are you studying?</label>
          <textarea ref={topicRef} value={topic} onChange={e => setTopic(e.target.value)}
            placeholder="e.g. Photosynthesis, World War II, Newton's Laws, Python programming…"
            style={{ width: '100%', minHeight: 80, resize: 'none', background: 'var(--card)', border: '1px solid var(--bdr2)', borderRadius: 'var(--rad-sm)', color: 'var(--ink)', fontFamily: 'var(--ff)', fontSize: 14, padding: '10px 12px', outline: 'none', lineHeight: 1.5 }} />
        </div>
        <div className="row" style={{ alignItems: 'flex-end', gap: '1rem' }}>
          <div>
            <label className="form-label">Difficulty</label>
            <div className="pill-row">
              {DIFF_OPTIONS.map(d => <div key={d} className={`pill${diff === d ? ' on' : ''}`} onClick={() => setDiff(d)}>{d}</div>)}
            </div>
          </div>
          <div>
            <label className="form-label">Questions</label>
            <div className="pill-row">
              {NUM_OPTIONS.map(n => <div key={n} className={`pill${num === n ? ' on' : ''}`} onClick={() => setNum(n)}>{n}</div>)}
            </div>
          </div>
          <div>
            <label className="form-label">Type</label>
            <div className="pill-row">
              {TYPE_OPTIONS.map(t => <div key={t} className={`pill${type === t ? ' on' : ''}`} onClick={() => setType(t)}>{t}</div>)}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
            <i className="ti ti-sparkles" /> Generate Quiz
          </button>
        </div>
      </div>

      {error && <div className="err-box "><i className="ti ti-alert-circle" /> {error}</div>} 
    </div>
  );

  // ── Loading ───────────────────────────────────────────
  if (loading) return (
    <div>
      {setupView}
      <div className="loader">
        <div className="dots"><span /><span /><span /></div>
        <span>Generating {num} {diff} questions on "{topic}"…</span>
      </div>
    </div>
  );

  // ── Results ───────────────────────────────────────────
  if (quizData && current >= quizData.questions.length) {
    const total = quizData.questions.length;
    const pct = Math.round((score / total) * 100);
    const emoji = pct >= 80 ? '🏆' : pct >= 60 ? '👍' : pct >= 40 ? '📚' : '💪';
    const msg = pct >= 80 ? 'Excellent work!' : pct >= 60 ? 'Good job!' : pct >= 40 ? 'Keep studying!' : "Don't give up!";
    return (
      <div>
        {setupView}
        <div className="quiz-result">
          <div style={{ fontSize: 36, marginBottom: '.5rem' }}>{emoji}</div>
          <div className="quiz-result-score">{score}/{total}</div>
          <div className="quiz-result-label">{msg} — {pct}% correct on {quizData.topic}</div>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={retry}><i className="ti ti-refresh" /> Retry</button>
            <button className="btn" onClick={handleGenerate}><i className="ti ti-sparkles" /> New Quiz</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Question ──────────────────────────────────────────
  if (quizData) {
    const q = quizData.questions[current];
    const pct = Math.round((current / quizData.questions.length) * 100);
    const isLast = current + 1 >= quizData.questions.length;
    return (
      <div>
        {setupView}
        <div className="q-card">
          <div className="q-meta">
            <span>Question {current + 1} of {quizData.questions.length} · {diff} · {quizData.topic}</span>
            <div className="q-progress"><div className="q-progress-fill" style={{ width: pct + '%' }} /></div>
          </div>
          <div className="q-text">{q.question}</div>
          <div className="q-opts">
            {q.options.map((opt, i) => {
              let cls = 'q-opt';
              if (answered) {
                if (i === answered.correct) cls += ' correct';
                else if (i === answered.selected) cls += ' wrong';
                else cls += ' dim';
              }
              return (
                <button key={i} className={cls} onClick={() => handleAnswer(i)} disabled={!!answered}>
                  <span className="opt-letter">{LETTERS[i] || i + 1}</span>{opt}
                </button>
              );
            })}
          </div>
          {answered && (
            <div className={`q-feedback${answered.selected === answered.correct ? ' correct' : ' wrong'}`}>
              <i className={`ti ${answered.selected === answered.correct ? 'ti-check' : 'ti-x'}`} />
              {' '}{answered.selected === answered.correct ? 'Correct! ' : 'Incorrect. '}{q.explanation}
            </div>
          )}
          {answered && (
            <div className="btn-row">
              <button className="btn btn-primary" onClick={nextQuestion}>
                {isLast ? 'See Results →' : 'Next Question →'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Empty ─────────────────────────────────────────────
  return (
    <div>
      {setupView}
      <div className="empty">
        <i className="ti ti-brain" />
        <p>Enter a topic and click Generate Quiz<br />to start an AI-powered test session</p>
      </div>
    </div>
  );
}
