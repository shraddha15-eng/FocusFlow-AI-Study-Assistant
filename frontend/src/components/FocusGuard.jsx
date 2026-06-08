// // src/components/FocusGuard.jsx
// import { useState, useRef, useEffect, useCallback } from 'react';
// import * as cocoSsd from '@tensorflow-models/coco-ssd';
// import '@tensorflow/tfjs';
// import { useEyeTracking } from '../hooks/useEyeTracking.js';
// import { addHistoryEntry } from '../api.js';
// import "../styles/FocusGuard.css";

// const SESSION_ID = 'focusflow-user';

// // function playBeep() {
// //   try {
// //     const ctx = new AudioContext();
// //     const o = ctx.createOscillator();
// //     const g = ctx.createGain();
// //     o.connect(g); g.connect(ctx.destination);
// //     o.frequency.value = 440;
// //     g.gain.setValueAtTime(0.1, ctx.currentTime);
// //     g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
// //     o.start(ctx.currentTime); o.stop(ctx.currentTime + 0.3);
// //   } catch (e) {}
// // }

// // playBeep function is replaced with playAlert function

// function playAlert(type = 'default') {
//   try {
//     const ctx = new AudioContext();

//     const osc = ctx.createOscillator();
//     const gain = ctx.createGain();

//     osc.connect(gain);
//     gain.connect(ctx.destination);

//     if (type === 'tab') {
//       osc.frequency.value = 220;
//     } else if (type === 'phone') {
//       osc.frequency.value = 180;
//     } else if (type === 'sleep') {
//       osc.frequency.value = 120;
//     } else {
//       osc.frequency.value = 440;
//     }

//     gain.gain.setValueAtTime(0.15, ctx.currentTime);

//     gain.gain.exponentialRampToValueAtTime(
//       0.001,
//       ctx.currentTime + 0.5
//     );

//     osc.start();
//     osc.stop(ctx.currentTime + 0.5);

//   } catch (e) {}
// }

// const FOCUS_STATES = {
//   idle: {
//     icon: '😴',
//     label: 'Idle',
//     sub: 'Start session to begin tracking',
//     cls: ''
//   },

//   focused: {
//     icon: '🎯',
//     label: 'Focused',
//     sub: 'Great concentration!',
//     cls: 'focused'
//   },

//   distracted: {
//     icon: '⚠️',
//     label: 'Distracted',
//     sub: 'Eyes moved away from screen',
//     cls: 'distracted'
//   },

//   away: {
//     icon: '👀',
//     label: 'Away',
//     sub: 'Face not detected',
//     cls: 'away'
//   },

//   tabswitched: {
//     icon: '🔀',
//     label: 'Tab Switched',
//     sub: 'Return to your study tab',
//     cls: 'distracted'
//   },

//   phoneDetected: {
//     icon: '📱',
//     label: 'Phone Detected',
//     sub: 'Avoid using phone while studying',
//     cls: 'danger'
//   },

//   sleepy: {
//     icon: '😴',
//     label: 'Drowsy',
//     sub: 'Eyes closed for too long',
//     cls: 'danger'
//   },

//   multiFace: {
//     icon: '👥',
//     label: 'Multiple Faces',
//     sub: 'Another person detected',
//     cls: 'warn'
//   },

//   ended: {
//     icon: '🛑',
//     label: 'Session Ended',
//     sub: 'Review your stats above',
//     cls: ''
//   },
// };

// export default function FocusGuard() {
//   const [active, setActive] = useState(false);
//   const [focusState, setFocusState] = useState('idle');
//   const [stats, setStats] = useState({ time: '0:00', tabSwitches: 0, distractions: 0, score: null });
//   const [meterPct, setMeterPct] = useState(0);
//   const [logs, setLogs] = useState([{ type: 'info', text: 'Waiting for session to begin…', time: '' }]);
//   const [settings, setSettings] = useState({ eye: true, tab: true, alert: true });

//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const sessionRef = useRef({ start: null, tabSwitches: 0, distractions: 0, focusedSecs: 0 });
//   const timerRef = useRef(null);
//   const eyeTracker = useEyeTracking();
//   const simCounter = useRef(0);


//   // add extra three refs

//   const closedEyesTimer = useRef(0);
//   const noFaceTimer = useRef(0);
//   const phoneTimer = useRef(0);
//   const objectModel = useRef(null);

//   const addLog = useCallback((type, text) => {
//     const time = new Date().toLocaleTimeString();
//     setLogs(prev => [{ type, text, time, id: Date.now() + Math.random() }, ...prev].slice(0, 12));
//   }, []);

//   const calcScore = useCallback(() => {
//     const { tabSwitches, distractions } = sessionRef.current;
//     const eyeContrib = Math.round(eyeTracker.getEyeScore() * 60);
//     const tabPenalty = Math.min(40, tabSwitches * 8);
//     const distPenalty = Math.min(20, distractions * 4);
//     return Math.max(0, eyeContrib + 40 - tabPenalty - distPenalty);
//   }, [eyeTracker]);

//   const onEyeResults = useCallback(({ state, eyeScore }) => {
//     if (!active) return;
//     setMeterPct(Math.round(eyeScore * 100));
//     if (state === 'distracted') {
//       sessionRef.current.distractions++;
//       setStats(s => ({ ...s, distractions: sessionRef.current.distractions }));
//       setFocusState('distracted');
//       if (settings.alert) playBeep();
//       addLog('warn', 'Distracted – eyes drifted away');
//     } else if (state === 'away') {
//       setFocusState('away');
//     }
//     else if (state === 'eyes_closed') {    // add extra eyes closed state it was not there initially
//       closedEyesTimer.current++;
//       if (closedEyesTimer.current >= 5) {
//         setFocusState('sleepy');
//         addLog('warn', 'Eyes closed too long');
//         if (settings.alert) {
//           playAlert('sleep');
//         }
//       }
//       else {
//         closedEyesTimer.current = 0;
//       }
     
//     } 
//     else {
//       setFocusState('focused');
//     }
//   }, [active, settings.alert, addLog]);

//   const simulateEyeTracking = useCallback(() => {
//     simCounter.current++;
//     const cycle = [18, 18, 18, 5];
//     const total = cycle.reduce((a, b) => a + b, 0);
//     const pos = simCounter.current % total;
//     let acc = 0, idx = 0;
//     for (let i = 0; i < cycle.length; i++) { acc += cycle[i]; if (pos < acc) { idx = i; break; } }
//     if (idx === cycle.length - 1) {
//       onEyeResults({ state: 'distracted', eyeScore: Math.max(0, eyeTracker.getEyeScore() - 0.05) });
//     } else {
//       onEyeResults({ state: 'focused', eyeScore: Math.min(1, eyeTracker.getEyeScore() + 0.03) });
//     }
//   }, [onEyeResults, eyeTracker]);

//   // new function to detect the objects

//   const detectObjects = async () => {

//   if (!objectModel.current || !videoRef.current) return;

//   const predictions = await objectModel.current.detect(
//     videoRef.current
//   );

//   const phone = predictions.find(
//     p => p.class === 'cell phone'
//   );

//   if (phone) {

//     phoneTimer.current++;

//     if (phoneTimer.current >= 3) {

//       setFocusState('phoneDetected');

//       addLog('warn', 'Phone detected');

//       if (settings.alert) {
//         playAlert('phone');
//       }
//     }

//   } else {
//     phoneTimer.current = 0;
//   }
// };
//   const startSession = useCallback(async () => {
//     objectModel.current = await cocoSsd.load();  // add load model here
//     sessionRef.current = { start: Date.now(), tabSwitches: 0, distractions: 0, focusedSecs: 0 };
//     eyeTracker.resetScore();
//     simCounter.current = 0;
//     setStats({ time: '0:00', tabSwitches: 0, distractions: 0, score: null });
//     setLogs([]);
//     setActive(true);
//     setFocusState('focused');
//     addLog('good', 'Session started');

//     const video = videoRef.current;
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } });
//       video.srcObject = stream;
//       video.style.display = 'block';
//       if (canvasRef.current) canvasRef.current.style.display = 'block';

//       const loaded = await eyeTracker.init(video, onEyeResults);
//       addLog('good', loaded ? 'Camera active – eye tracking running' : 'Camera active – simulated tracking');
//     } catch (e) {
//       addLog('warn', 'Camera denied – tab detection only');
//     }

//     timerRef.current = setInterval(() => {
//       sessionRef.current.focusedSecs++;
//       const elapsed = Math.floor((Date.now() - sessionRef.current.start) / 1000);
//       const m = Math.floor(elapsed / 60), s = elapsed % 60;
//       const timeStr = `${m}:${s < 10 ? '0' : ''}${s}`;
//       if (!eyeTracker.isLoaded()) simulateEyeTracking();
//       const score = calcScore();
//       setStats(prev => ({ ...prev, time: timeStr, score }));
//     }, 1000);
//   }, [eyeTracker, onEyeResults, simulateEyeTracking, calcScore, addLog]);

//   const stopSession = useCallback(async () => {
//     setActive(false);
//     clearInterval(timerRef.current);
//     eyeTracker.stop();

//     const video = videoRef.current;
//     if (video?.srcObject) { video.srcObject.getTracks().forEach(t => t.stop()); video.srcObject = null; }
//     if (video) video.style.display = 'none';
//     if (canvasRef.current) canvasRef.current.style.display = 'none';

//     const score = calcScore();
//     const elapsed = Math.floor((Date.now() - sessionRef.current.start) / 1000);
//     const m = Math.floor(elapsed / 60), s = elapsed % 60;
//     addLog('good', `Session ended — ${m}m ${s}s, score: ${score}%`);
//     setFocusState('ended');
//     setStats(prev => ({ ...prev, score }));

//     try {
//       await addHistoryEntry(SESSION_ID, {
//         type: 'focus', title: 'Focus Session',
//         meta: `${m}m ${s}s · ${sessionRef.current.tabSwitches} tab switches`,
//         score: score + '%',
//       });
//     } catch (e) { console.error('Failed to save history:', e); }
//   }, [eyeTracker, calcScore, addLog]);

//   // Tab visibility detection
//   useEffect(() => {
//     const handler = () => {
//       if (!active || !settings.tab) return;
//       if (document.hidden) {
//         sessionRef.current.tabSwitches++;
//         setStats(s => ({ ...s, tabSwitches: sessionRef.current.tabSwitches }));
//         setFocusState('tabswitched');
//         addLog('warn', 'Tab switched – you left the study page!');
//       } else {
//         setFocusState('focused');
//         addLog('info', 'Returned to study tab');
//       }
//     };
//     document.addEventListener('visibilitychange', handler);
//     return () => document.removeEventListener('visibilitychange', handler);
//   }, [active, settings.tab, addLog]);

//   useEffect(() => () => { clearInterval(timerRef.current); eyeTracker.stop(); }, []);

//   const fs = FOCUS_STATES[focusState];
//   const meterColor = meterPct >= 70 ? 'var(--accent)' : meterPct >= 40 ? 'var(--warn)' : 'var(--danger)';
//   const scoreClass = stats.score == null ? '' : stats.score >= 70 ? 'good' : stats.score >= 40 ? 'warn' : 'bad';

//   return (
//     <div>
//       <div className="panel-header">
//         <div className="panel-title">Focus Guard</div>
//         <div className="panel-sub">Real-time eye tracking, tab detection &amp; focus scoring powered by MediaPipe</div>
//       </div>

//       <div className="stat-grid">
//         <div className="stat"><div className={`stat-n ${scoreClass}`}>{stats.score != null ? stats.score + '%' : '—'}</div><div className="stat-l">Focus Score</div></div>
//         <div className="stat"><div className="stat-n">{stats.time}</div><div className="stat-l">Session Time</div></div>
//         <div className="stat"><div className="stat-n">{stats.tabSwitches}</div><div className="stat-l">Tab Switches</div></div>
//         <div className="stat"><div className="stat-n">{stats.distractions}</div><div className="stat-l">Distractions</div></div>
//       </div>

//       <div className="row">
//         <div className="card" style={{ flex: '1.2', minWidth: 240 }}>
//           <div className="card-title"><i className="ti ti-camera" /> Eye Tracking Feed</div>
//           <div className="cam-wrapper">
//             <video ref={videoRef} autoPlay muted playsInline style={{ display: 'none', width: '100%', height: '100%', objectFit: 'cover' }} />
//             <canvas ref={canvasRef} style={{ display: 'none', position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
//             {!active && (
//               <div className="cam-off-overlay">
//                 <i className="ti ti-camera-off" style={{ fontSize: 36 }} />
//                 <p>Camera inactive</p>
//               </div>
//             )}
//           </div>
//           <div className="focus-meter" style={{ margin: '.75rem 0 .25rem' }}>
//             <div className="focus-meter-fill" style={{ width: meterPct + '%', background: meterColor }} />
//           </div>
//           <div style={{ fontSize: 11, color: 'var(--ink3)', display: 'flex', justifyContent: 'space-between' }}>
//             <span>0%</span><span>{meterPct ? meterPct + '%' : '—'}</span><span>100%</span>
//           </div>
//           <div className="btn-row">
//             {!active
//               ? <button className="btn btn-primary" onClick={startSession}><i className="ti ti-player-play" /> Start Session</button>
//               : <button className="btn btn-danger" onClick={stopSession}><i className="ti ti-player-stop" /> End Session</button>
//             }
//           </div>
//         </div>

//         <div className="card" style={{ flex: 1 }}>
//           <div className={`focus-state-display${fs.cls ? ' ' + fs.cls : ''}`}>
//             <div className="fsd-icon">{fs.icon}</div>
//             <div className={`fsd-label${fs.cls ? ' ' + fs.cls : ''}`}>{fs.label}</div>
//             <div className="fsd-sub">{fs.sub}</div>
//           </div>
//           <div className="card-title" style={{ marginTop: '.5rem' }}><i className="ti ti-bell" /> Activity Log</div>
//           <div className="alert-log">
//             {logs.map((l, i) => (
//               <div key={l.id || i} className={`log-item ${l.type}`}>
//                 <i className={`ti ${l.type === 'good' ? 'ti-check' : l.type === 'warn' ? 'ti-alert-triangle' : 'ti-info-circle'}`}
//                   style={{ color: l.type === 'good' ? 'var(--accent)' : l.type === 'warn' ? 'var(--warn)' : 'var(--ink3)', fontSize: 14 }} />
//                 <span className="log-text">{l.text}</span>
//                 <span className="log-time">{l.time}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       <div className="card" style={{ marginTop: '1rem' }}>
//         <div className="card-title"><i className="ti ti-settings" /> Tracking Settings</div>
//         <div className="row" style={{ gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
//           {[['eye', 'Eye movement detection'], ['tab', 'Tab switch detection'], ['alert', 'Sound alerts']].map(([key, label]) => (
//             <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--ink2)' }}>
//               <input type="checkbox" checked={settings[key]} onChange={e => setSettings(s => ({ ...s, [key]: e.target.checked }))}
//                 style={{ accentColor: 'var(--accent)' }} />
//               {label}
//             </label>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }




// src/components/FocusGuard.jsx

import { useState, useRef, useEffect, useCallback } from 'react';
import { useEyeTracking } from '../hooks/useEyeTracking.js';
import { addHistoryEntry } from '../api.js';

import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';

import "../styles/FocusGuard.css";

const SESSION_ID = 'focusflow-user';

/* ---------------- ALERT SOUND SYSTEM ---------------- */

function playAlert(type = 'default') {
  try {
    const ctx = new AudioContext();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (type) {
      case 'tab':
        osc.frequency.value = 220;
        break;

      case 'phone':
        osc.frequency.value = 160;
        break;

      case 'sleep':
        osc.frequency.value = 110;
        break;

      case 'away':
        osc.frequency.value = 260;
        break;

      default:
        osc.frequency.value = 440;
    }

    gain.gain.setValueAtTime(0.15, ctx.currentTime);

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + 0.5
    );

    osc.start();
    osc.stop(ctx.currentTime + 0.5);

  } catch (e) {
    console.log(e);
  }
}

/* ---------------- FOCUS STATES ---------------- */

const FOCUS_STATES = {

  idle: {
    icon: '😴',
    label: 'Idle',
    sub: 'Start session to begin tracking',
    cls: ''
  },

  focused: {
    icon: '🎯',
    label: 'Focused',
    sub: 'Great concentration!',
    cls: 'focused'
  },

  distracted: {
    icon: '⚠️',
    label: 'Distracted',
    sub: 'Eyes moved away',
    cls: 'distracted'
  },

  away: {
    icon: '👀',
    label: 'Away',
    sub: 'Face not detected',
    cls: 'away'
  },

  tabswitched: {
    icon: '🔀',
    label: 'Tab Switched',
    sub: 'Return to study tab',
    cls: 'distracted'
  },

  phoneDetected: {
    icon: '📱',
    label: 'Phone Detected',
    sub: 'Avoid phone usage while studying',
    cls: 'danger'
  },

  sleepy: {
    icon: '😴',
    label: 'Drowsy',
    sub: 'Eyes closed too long',
    cls: 'danger'
  },

  multiFace: {
    icon: '👥',
    label: 'Multiple Faces',
    sub: 'Another person detected',
    cls: 'warn'
  },

  ended: {
    icon: '🛑',
    label: 'Session Ended',
    sub: 'Review your stats',
    cls: ''
  }
};

export default function FocusGuard() {

  /* ---------------- STATES ---------------- */

  const [active, setActive] = useState(false);

  const [focusState, setFocusState] = useState('idle');

  const [stats, setStats] = useState({
    time: '0:00',
    tabSwitches: 0,
    distractions: 0,
    score: null,
  });

  const [meterPct, setMeterPct] = useState(0);

  const [logs, setLogs] = useState([
    {
      type: 'info',
      text: 'Waiting for session...',
      time: ''
    }
  ]);

  const [settings, setSettings] = useState({
    eye: true,
    tab: true,
    alert: true,
    phone: true,
    sleepy: true
  });

  /* ---------------- REFS ---------------- */

  const videoRef = useRef(null);

  const canvasRef = useRef(null);

  const timerRef = useRef(null);

  const objectModel = useRef(null);

  const eyeTracker = useEyeTracking();

  const sessionRef = useRef({
    start: null,
    tabSwitches: 0,
    distractions: 0,
    focusedSecs: 0
  });

  const closedEyesTimer = useRef(0);

  const noFaceTimer = useRef(0);

  const phoneTimer = useRef(0);

  /* ---------------- LOGGING ---------------- */

  const addLog = useCallback((type, text) => {

    const time = new Date().toLocaleTimeString();

    setLogs(prev => [
      {
        type,
        text,
        time,
        id: Date.now() + Math.random()
      },
      ...prev
    ].slice(0, 12));

  }, []);

  /* ---------------- SCORE ---------------- */

  const calcScore = useCallback(() => {

    const {
      tabSwitches,
      distractions
    } = sessionRef.current;

    const eyeContrib =
      Math.round(eyeTracker.getEyeScore() * 60);

    const tabPenalty =
      Math.min(40, tabSwitches * 8);

    const distPenalty =
      Math.min(20, distractions * 4);

    return Math.max(
      0,
      eyeContrib + 40 - tabPenalty - distPenalty
    );

  }, [eyeTracker]);

  /* ---------------- OBJECT DETECTION ---------------- */

  const detectObjects = useCallback(async () => {

    if (
      !objectModel.current ||
      !videoRef.current ||
      !settings.phone
    ) return;

    try {

      const predictions =
        await objectModel.current.detect(
          videoRef.current
        );

      /* PHONE DETECTION */

      const phone = predictions.find(
        p => p.class === 'cell phone'
      );

      if (phone) {

        phoneTimer.current++;

        if (phoneTimer.current >= 3) {

          setFocusState('phoneDetected');

          addLog(
            'warn',
            'Phone detected'
          );

          if (settings.alert) {
            playAlert('phone');
          }
        }

      } else {
        phoneTimer.current = 0;
      }

      /* MULTIPLE PERSON DETECTION */

      const persons =
        predictions.filter(
          p => p.class === 'person'
        );

      if (persons.length > 1) {

        setFocusState('multiFace');

        addLog(
          'warn',
          'Multiple people detected'
        );
      }

    } catch (e) {
      console.log(e);
    }

  }, [settings.phone, settings.alert, addLog]);

  /* ---------------- EYE TRACKING ---------------- */

  const onEyeResults = useCallback(({
    state,
    eyeScore
  }) => {

    if (!active) return;

    setMeterPct(Math.round(eyeScore * 100));

    /* DISTRACTION */

    if (state === 'distracted') {

      sessionRef.current.distractions++;

      setStats(s => ({
        ...s,
        distractions:
          sessionRef.current.distractions
      }));

      setFocusState('distracted');

      addLog(
        'warn',
        'Eyes moved away'
      );

      if (settings.alert) {
        playAlert();
      }
    }

    /* AWAY */

    else if (state === 'away') {

      noFaceTimer.current++;

      setFocusState('away');

      if (
        noFaceTimer.current >= 5 &&
        settings.alert
      ) {
        playAlert('away');
      }

    }

    /* SLEEPY */

    else if (
      state === 'eyes_closed'
    ) {

      closedEyesTimer.current++;

      if (
        closedEyesTimer.current >= 5
      ) {

        setFocusState('sleepy');

        addLog(
          'warn',
          'Eyes closed too long'
        );

        if (
          settings.alert &&
          settings.sleepy
        ) {
          playAlert('sleep');
        }
      }

    }

    /* FOCUSED */

    else {

      closedEyesTimer.current = 0;

      noFaceTimer.current = 0;

      setFocusState('focused');
    }

  }, [
    active,
    settings.alert,
    settings.sleepy,
    addLog
  ]);

  /* ---------------- START SESSION ---------------- */

  const startSession = useCallback(async () => {

    sessionRef.current = {
      start: Date.now(),
      tabSwitches: 0,
      distractions: 0,
      focusedSecs: 0
    };

    eyeTracker.resetScore();

    setStats({
      time: '0:00',
      tabSwitches: 0,
      distractions: 0,
      score: null
    });

    setLogs([]);

    setActive(true);

    setFocusState('focused');

    addLog(
      'good',
      'Session started'
    );

    try {

      /* CAMERA */

      const stream =
        await navigator.mediaDevices
          .getUserMedia({
            video: {
              width: 640,
              height: 480,
              facingMode: 'user'
            }
          });

      const video = videoRef.current;

      video.srcObject = stream;

      video.style.display = 'block';

      if (canvasRef.current) {
        canvasRef.current.style.display =
          'block';
      }

      /* EYE TRACKER */

      await eyeTracker.init(
        video,
        onEyeResults
      );

      /* OBJECT DETECTOR */

      objectModel.current =
        await cocoSsd.load();

      addLog(
        'good',
        'AI tracking started'
      );

    } catch (e) {

      addLog(
        'warn',
        'Camera permission denied'
      );

      console.log(e);
    }

    /* MAIN TIMER */

    timerRef.current =
      setInterval(async () => {

        sessionRef.current.focusedSecs++;

        await detectObjects();

        const elapsed =
          Math.floor(
            (
              Date.now() -
              sessionRef.current.start
            ) / 1000
          );

        const m =
          Math.floor(elapsed / 60);

        const s =
          elapsed % 60;

        const timeStr =
          `${m}:${s < 10 ? '0' : ''}${s}`;

        const score =
          calcScore();

        setStats(prev => ({
          ...prev,
          time: timeStr,
          score
        }));

      }, 1000);

  }, [
    eyeTracker,
    onEyeResults,
    detectObjects,
    calcScore,
    addLog
  ]);

  /* ---------------- STOP SESSION ---------------- */

  const stopSession = useCallback(async () => {

    setActive(false);

    clearInterval(timerRef.current);

    eyeTracker.stop();

    const video = videoRef.current;

    if (video?.srcObject) {

      video.srcObject
        .getTracks()
        .forEach(t => t.stop());

      video.srcObject = null;
    }

    if (video) {
      video.style.display = 'none';
    }

    if (canvasRef.current) {
      canvasRef.current.style.display =
        'none';
    }

    const score = calcScore();

    const elapsed =
      Math.floor(
        (
          Date.now() -
          sessionRef.current.start
        ) / 1000
      );

    const m =
      Math.floor(elapsed / 60);

    const s =
      elapsed % 60;

    addLog(
      'good',
      `Session ended — ${m}m ${s}s`
    );

    setFocusState('ended');

    setStats(prev => ({
      ...prev,
      score
    }));

    try {

      await addHistoryEntry(
        SESSION_ID,
        {
          type: 'focus',
          title: 'Focus Session',
          meta:
            `${m}m ${s}s · ` +
            `${sessionRef.current.tabSwitches} tab switches`,
          score: score + '%',
        }
      );

    } catch (e) {
      console.error(e);
    }

  }, [
    eyeTracker,
    calcScore,
    addLog
  ]);

  /* ---------------- TAB SWITCH DETECTION ---------------- */

  useEffect(() => {

    const handler = () => {

      if (
        !active ||
        !settings.tab
      ) return;

      if (document.hidden) {

        sessionRef.current.tabSwitches++;

        setStats(s => ({
          ...s,
          tabSwitches:
            sessionRef.current.tabSwitches
        }));

        setFocusState('tabswitched');

        addLog(
          'warn',
          'Tab switched'
        );

        if (settings.alert) {
          playAlert('tab');
        }

      } else {

        setFocusState('focused');

        addLog(
          'info',
          'Returned to tab'
        );
      }
    };

    document.addEventListener(
      'visibilitychange',
      handler
    );

    return () =>
      document.removeEventListener(
        'visibilitychange',
        handler
      );

  }, [
    active,
    settings.tab,
    settings.alert,
    addLog
  ]);

  /* ---------------- CLEANUP ---------------- */

  useEffect(() => {

    return () => {

      clearInterval(timerRef.current);

      eyeTracker.stop();
    };

  }, []);

  /* ---------------- UI ---------------- */

  const fs = FOCUS_STATES[focusState];

  const meterColor =
    meterPct >= 70
      ? 'var(--accent)'
      : meterPct >= 40
      ? 'var(--warn)'
      : 'var(--danger)';

  return (

    <div>

      <div className="panel-header">
        <div className="panel-title">
          Focus Guard
        </div>

        <div className="panel-sub">
          AI-powered focus monitoring system
        </div>
      </div>

      {/* STATS */}

      <div className="stat-grid">

        <div className="stat">
          <div className="stat-n">
            {stats.score != null
              ? stats.score + '%'
              : '—'}
          </div>

          <div className="stat-l">
            Focus Score
          </div>
        </div>

        <div className="stat">
          <div className="stat-n">
            {stats.time}
          </div>

          <div className="stat-l">
            Session Time
          </div>
        </div>

        <div className="stat">
          <div className="stat-n">
            {stats.tabSwitches}
          </div>

          <div className="stat-l">
            Tab Switches
          </div>
        </div>

        <div className="stat">
          <div className="stat-n">
            {stats.distractions}
          </div>

          <div className="stat-l">
            Distractions
          </div>
        </div>

      </div>

      {/* MAIN */}

      <div className="row">

        {/* CAMERA */}

        <div
          className="card"
          style={{
            flex: '1.2',
            minWidth: 240
          }}
        >

          <div className="card-title">
            AI Camera Feed
          </div>

          <div className="cam-wrapper">

            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              style={{
                display: 'none',
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />

            <canvas
              ref={canvasRef}
              style={{
                display: 'none',
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%'
              }}
            />

            {!active && (
              <div className="cam-off-overlay">
                <p>Camera inactive</p>
              </div>
            )}

          </div>

          {/* FOCUS METER */}

          <div
            className="focus-meter"
            style={{
              margin:
                '.75rem 0 .25rem'
            }}
          >

            <div
              className="focus-meter-fill"
              style={{
                width:
                  meterPct + '%',
                background:
                  meterColor
              }}
            />

          </div>

          <div className="btn-row">

            {!active ? (

              <button
                className="btn btn-primary"
                onClick={startSession}
              >
                Start Session
              </button>

            ) : (

              <button
                className="btn btn-danger"
                onClick={stopSession}
              >
                End Session
              </button>

            )}

          </div>

        </div>

        {/* STATUS */}

        <div
          className="card"
          style={{ flex: 1 }}
        >

          <div
            className={`focus-state-display ${
              fs.cls || ''
            }`}
          >

            <div className="fsd-icon">
              {fs.icon}
            </div>

            <div className="fsd-label">
              {fs.label}
            </div>

            <div className="fsd-sub">
              {fs.sub}
            </div>

          </div>

          {/* LOGS */}

          <div
            className="card-title"
            style={{
              marginTop: '.5rem'
            }}
          >
            Activity Log
          </div>

          <div className="alert-log">

            {logs.map((l, i) => (

              <div
                key={l.id || i}
                className={`log-item ${l.type}`}
              >

                <span className="log-text">
                  {l.text}
                </span>

                <span className="log-time">
                  {l.time}
                </span>

              </div>

            ))}

          </div>

        </div>

      </div>

      {/* SETTINGS */}

      <div
        className="card"
        style={{
          marginTop: '1rem'
        }}
      >

        <div className="card-title">
          Tracking Settings
        </div>

        <div
          className="row"
          style={{
            gap: '1rem',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}
        >

          {[
            ['eye', 'Eye Tracking'],
            ['tab', 'Tab Detection'],
            ['alert', 'Sound Alerts'],
            ['phone', 'Phone Detection'],
            ['sleepy', 'Sleep Detection']
          ].map(([key, label]) => (

            <label
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                fontSize: 13
              }}
            >

              <input
                type="checkbox"
                checked={settings[key]}
                onChange={e =>
                  setSettings(s => ({
                    ...s,
                    [key]:
                      e.target.checked
                  }))
                }
              />

              {label}

            </label>

          ))}

        </div>

      </div>

    </div>
  );
}