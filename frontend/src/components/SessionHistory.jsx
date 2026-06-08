
// src/components/SessionHistory.jsx
import { useState, useEffect, useCallback } from 'react';
import { fetchHistory, clearHistory } from '../api.js';
import "../styles/SessionHistory.css";


const SESSION_ID = 'focusflow-user';
const FILTERS = ['all', 'focus', 'quiz', 'summary'];
const ICONS = { focus: 'ti-eye', quiz: 'ti-brain', summary: 'ti-file-description' };

export default function SessionHistory() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchHistory(SESSION_ID);
      setHistory(data.history || []);
    } catch (e) {
      console.error('Failed to load history:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleClear() {
    if (!confirm('Clear all history? This cannot be undone.')) return;
    await clearHistory(SESSION_ID);
    setHistory([]);
  }

  function exportHistory() {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `focusflow-history-${Date.now()}.json`;
    a.click();
  }

  const filtered = filter === 'all' ? history : history.filter(h => h.type === filter);

  return (
    <div>
      <div className="panel-header">
        <div className="panel-title">Session History</div>
        <div className="panel-sub">All your focus sessions, quiz attempts, and summaries</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '.5rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          {FILTERS.map(f => (
            <button key={f} className="btn btn-sm" onClick={() => setFilter(f)}
              style={{ borderColor: filter === f ? 'var(--accent)' : '', color: filter === f ? 'var(--accent)' : '' }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          <button className="btn btn-sm" onClick={exportHistory}><i className="ti ti-download" /> Export</button>
          <button className="btn btn-sm btn-danger" onClick={handleClear}><i className="ti ti-trash" /> Clear All</button>
        </div>
      </div>

      {loading && (
        <div className="loader"><div className="dots"><span /><span /><span /></div><span>Loading history…</span></div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="hist-empty" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--ink3)' }}>
          <i className="ti ti-history" style={{ fontSize: 40, display: 'block', marginBottom: '.75rem' }} />
          <p style={{ fontSize: 14 }}>No history yet.<br />Complete a session, quiz, or summary to see it here.</p>
        </div>
      )}

      <div className="hist-list">
        {filtered.map(h => (
          <div key={h.id || h.ts} className="hist-item">
            <div className={`hist-icon ${h.type}`}>
              <i className={`ti ${ICONS[h.type] || 'ti-dot'}`} />
            </div>
            <div className="hist-info">
              <div className="hist-title">{h.title}</div>
              <div className="hist-meta">{h.meta} · {h.date}</div>
            </div>
            {h.score && <div className="hist-score">{h.score}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
