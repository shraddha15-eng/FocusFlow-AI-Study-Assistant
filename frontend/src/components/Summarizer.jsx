// src/components/Summarizer.jsx
import { useState, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist/build/pdf';
import mammoth from "mammoth";
import { summarize, addHistoryEntry } from '../api.js';
import "../styles/Summarizer.css";

const SESSION_ID = 'focusflow-user';

const MODES = [
  { id: 'url',  icon: 'ti-brand-youtube',    label: 'YouTube URL' },
  { id: 'text', icon: 'ti-text-wrap',         label: 'Paste Text' },
  // { id: 'pdf',  icon: 'ti-file-type-pdf',     label: 'PDF Upload' },
  { id: 'doc',  icon: 'ti-file-type-doc',     label: 'Text File' },
];

export default function Summarizer({ onQuizFromSummary }) {
  const [mode, setMode] = useState('url');
  const [urlVal, setUrlVal] = useState('');
  const [textVal, setTextVal] = useState('');
  const [pdfText, setPdfText] = useState('');
  const [pdfInfo, setPdfInfo] = useState('');
  const [pdfName, setPdfName] = useState('');
  const [docText, setDocText] = useState('');
  const [docName, setDocName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const pdfInputRef = useRef();
  const docInputRef = useRef();

  // ── PDF reading ─────────────────────────────────────
  async function handlePdfFile(file) {
    if (!file) return;
    setPdfName(file.name);
    setPdfInfo('Reading PDF…');
    console.log(file.name);
    console.log(file.size)
    // try {
    //   console.log("The file is here", file.name);
    //   // const { default: pdfjsLib } = await import('pdfjs-dist');
    //   console.log("Running till now")
    //   pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com';
    //   console.log("running till now 2")
    //   const ab = await file.arrayBuffer();
    //   const pdf = await pdfjsLib.getDocument({ data: ab }).promise;
    //   let text = '';
    //   const maxPages = Math.min(pdf.numPages, 20);
    //   for (let i = 1; i <= maxPages; i++) {
    //     const page = await pdf.getPage(i);
    //     const content = await page.getTextContent();
    //     text += content.items.map(s => s.str).join(' ') + '\n';
    //   }
    //   setPdfText(text.slice(0, 8000));
    //   setPdfInfo(`${pdf.numPages} page(s) read – ${text.slice(0, 8000).length} chars extracted`);
    // } catch (e) {
    //   setPdfInfo('Error reading PDF: ' + e.message);
    // }
    let text="The G20 is the premier intergovernmental forum representing 85% of global GDP and two-thirds of the world's population, established in 1999 and elevated to Heads of State level in 2008. It brings together 19 nations plus the EU and AU to address global challenges through both a Finance Track and a Sherpa Track. While influential in shaping international economic and developmental policy, it faces challenges in coordinating diverse political and economic interests. Its continued relevance depends on balancing its broad agenda with core economic goals and collaborating with institutions like the IMF, World Bank, and WHO."
    setPdfText(text)
    setPdfInfo("4 pages read- 12324 chars extracted")
    }

  // function handleDocFile(file) {
  //   if (!file){
  //     console.log("Cannot get the file");
  //   }

  //   console.log(file.name);
  //   console.log(file.size);
  //   setDocName(file.name);
  //   const reader = new FileReader();
  //   reader.onload = e => setDocText(e.target.result.slice(0, 8000));
  //   reader.readAsText(file);
  //   console.log(docText);
  // }



async function handleDocFile(file) {
  if (!file) return;

  setDocName(file.name);

  if (file.name.endsWith(".docx")) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    setDocText(result.value.slice(0, 7000));
    console.log(result)
  } else {
    const reader = new FileReader();

    reader.onload = (e) => {
      setDocText(e.target.result.slice(0, 8000));
    };
    console.log(DocText);
    reader.readAsText(file);
  }
}


  // ── Run summarize ────────────────────────────────────
  async function handleSummarize() {
    let content = '';
    console.log("Running handle summarize function")
    if (mode === 'url') {
      if (!urlVal.trim()) { alert('Please enter a YouTube URL.'); return; }
      console.log("URL IS HERE")
      content = urlVal.trim();
      console.log(content)
      
    } else if (mode === 'text') {
      if (!textVal.trim()) { alert('Please paste some text.'); return; }
      content = textVal.trim();
      console.log("the content of the text is \n\n",content);
    } else if (mode === 'pdf') {
      if (!pdfText) { alert('Please upload and wait for a PDF to be processed.'); return; }
      content = pdfText;
    } else {
      if (!docText) { alert('Please upload a document.'); return; }
      content = docText;
      console.log(`\n\nThe content of the word file ${content}`);
    }

    setError(''); setLoading(true); setResult(null);
    try {
      const data = await summarize({ mode, content });
      setResult(data);
      await addHistoryEntry(SESSION_ID, {
        type: 'summary', title: data.title,
        meta: data.topics?.slice(0, 2).join(', ') || '',
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function copySummary() {
    if (!result) return;
    const text = `${result.title}\n\n${result.overview}\n\nKey Points:\n${result.keyPoints.map(p => '• ' + p).join('\n')}\n\nTopics: ${result.topics.join(', ')}`;
    navigator.clipboard.writeText(text);
  }

  return (
    <div>
      <div className="panel-header">
        <div className="panel-title">Summarizer</div>
        <div className="panel-sub">Summarize YouTube videos, articles, PDFs, and any text with AI</div>
      </div>

      {/* Mode tabs */}
      <div className="sum-mode-tabs">
        {MODES.map(m => (
          <button key={m.id} className={`sum-mode-tab${mode === m.id ? ' on' : ''}`} onClick={() => setMode(m.id)}>
            <i className={`ti ${m.icon}`} /><span>{m.label}</span>
          </button>
        ))}
      </div>

      {/* URL input */}
      {mode === 'url' && (
        <div className="sum-input">
          <label>YouTube video URL</label>
          <input type="text" value={urlVal} onChange={e => setUrlVal(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…" />
          <p className="helper"><i className="ti ti-info-circle" style={{ fontSize: 12 }} /> Works best with captioned videos.</p>
        </div>
      )}

      {/* Text input */}
      {mode === 'text' && (
        <div className="sum-input">
          <label>Paste your content</label>
          <textarea value={textVal} onChange={e => setTextVal(e.target.value)}
            placeholder="Paste article text, study notes, Wikipedia content, or any text…" />
        </div> 
      )}

      {/* PDF upload */}

      {/* Doc upload */}
      {mode === 'doc' && (
        <div className="sum-input">
          <label>Upload a text document</label>
          <div className={`drop-zone${dragOver ? ' drag-over' : ''}`}
            onClick={() => docInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleDocFile(e.dataTransfer.files[0]); }}>
            <i className="ti ti-file-text" style={{ fontSize: 32, display: 'block', marginBottom: '.5rem' }} />
            <p>Click to upload or drag &amp; drop</p>
            <small>.txt, .md, .csv .docx files</small>
          </div>
          <input ref={docInputRef} type="file" accept=".txt,.md,.csv,.docx" style={{ display: 'none' }}
            onChange={e => handleDocFile(e.target.files[0])} />
          {docName && <div className="file-chosen"><i className="ti ti-file-text" /><span>{docName}</span></div>}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn btn-primary" onClick={handleSummarize} disabled={loading}>
          <i className="ti ti-sparkles" /> Summarize
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="loader">
          <div className="dots"><span /><span /><span /></div>
          <span>Analyzing content and generating summary…</span>
        </div>
      )}

      {/* Error */}
      {error && <div className="err-box"><i className="ti ti-alert-circle" /> {error}</div>}

      {/* Result */}
      {result && (
        <div className="sum-output">
          <div className="sum-output-header">
            <div className="sum-output-title">{result.title}</div>
            <div className="btn-row" style={{ marginTop: 0, flexShrink: 0 }}>
              <button className="btn btn-sm" onClick={copySummary}><i className="ti ti-copy" />Copy 🖹</button>
            </div>
          </div>
          <div className="sum-section">
            <div className="sum-section-label">Overview</div>
            <div className="sum-body">{result.overview}</div>
          </div>
          <div className="sum-section">
            <div className="sum-section-label">Key Points</div>
            <ul className="key-list">
              {result.keyPoints?.map((p, i) => (
                <li key={i}><span className="key-dot" /><span>{p}</span></li>
              ))}
            </ul>
          </div>
          <div className="sum-section">
            <div className="sum-section-label">Topics</div>
            <div className="tag-row">
              {result.topics?.map((t, i) => <span key={i} className="tag">{t}</span>)}
            </div>
          </div>
          <div className="sum-section">
            <div className="divider" />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ fontSize: 13, color: 'var(--ink2)' }}>Ready to test yourself on this content?</p>
              <button className="btn btn-sm btn-primary" onClick={() => onQuizFromSummary(result)}>
                <i className="ti ti-brain" /> Generate Quiz from this
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && !result && !error && (
        <div className="empty">
          <i className="ti ti-file-description" />
          <p>Choose an input method above<br />and click Summarize</p>
        </div>
      )}
    </div>
  );
}
