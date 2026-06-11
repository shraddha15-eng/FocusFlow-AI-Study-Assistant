// src/App.jsx
import { useState } from 'react';
import FocusGuard from './components/FocusGuard.jsx';
import QuizBot from './components/QuizBot.jsx';
import Summarizer from './components/Summarizer.jsx';
import SessionHistory from './components/SessionHistory.jsx';
import './App.css';

const NAV = [
  { id: 'focus',   icon: 'ti-eye',              label: 'Focus Guard',     section: 'Monitor' },
  { id: 'quiz',    icon: 'ti-brain',             label: 'Quiz Bot',        section: 'Learn' },
  { id: 'summary', icon: 'ti-file-description',  label: 'Summarizer',      section: null },
  { id: 'history', icon: 'ti-history',           label: 'Session History', section: 'Data' },
];

export default function App() {
  const [panel, setPanel] = useState('focus');
  const [sessionActive, setSessionActive] = useState(false);
  const [quizTopic, setQuizTopic] = useState('');

  function handleQuizFromSummary(summary) {
    const topic = summary.title + ': ' + summary.keyPoints.slice(0, 3).join('; ');
    setQuizTopic(topic);
    setPanel('quiz');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* ── Topbar ─────────────────────────────────────── */}
      <header className="topbar">
        <a className="logo" href="#">Focus<em>Flow</em> <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--ink3)', letterSpacing: 0 }}>AI</span></a>
        <div className="topbar-right">
          <div className="session-badge">
            <div className={`pulse-dot${sessionActive ? ' on' : ''}`} />
            <span>{sessionActive ? 'Session active' : 'No session'}</span>
          </div>
        </div>
      </header>

      <div className="layout">
        {/* ── Sidebar ──────────────────────────────────── */}
        <nav className="sidebar">
          {NAV.map((item, i) => (
            <div key={item.id}>
              {item.section && (
                <div className="nav-section" style={i > 0 ? { marginTop: '.5rem' } : {}}>{item.section}</div>
              )}
              {item.id === 'history' && <div className="nav-divider" />}
              <button
                className={`nav-item${panel === item.id ? ' active' : ''}`}
                onClick={() => setPanel(item.id)}
              >
                <i className={`ti ${item.icon}`} /> {item.label}
              </button>
            </div>
          ))}
        </nav>

        {/* ── Main content ────────────────────────────── */}
        <main className="main">
          <div className={`panel${panel === 'focus' ? ' active' : ''}`}>
            <FocusGuard onSessionChange={setSessionActive} />
          </div>
          <div className={`panel${panel === 'quiz' ? ' active' : ''}`}>
            <QuizBot key={quizTopic} initialTopic={quizTopic} />
          </div>
          <div className={`panel${panel === 'summary' ? ' active' : ''}`}>
            <Summarizer onQuizFromSummary={handleQuizFromSummary} />
          </div>
          <div className={`panel${panel === 'history' ? ' active' : ''}`}>
            {panel === 'history' && <SessionHistory />}
          </div>
        </main>
      </div>
    </div>
  );
}

