import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import claudeRouter from './routes/claude.js';  // router is named as claudeRouter
import historyRouter from './routes/history.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ── Security & Middleware ──────────────────────────────────
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' })); // allow large PDF text payloads

// CORS - allow the React dev server (and production URL)
const allowedOrigins = [
  process.env.CORS_ORIGIN || 'http://localhost:5173'
  // ,'http://localhost:3000',
];
app.use(cors({
  origin: (origin, cb) => {
    // allow non-browser requests (Postman, curl) and listed origins
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

// ── Rate Limiting ──────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,   // 1 minute window
  max: 30,               // 30 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down.' },
});
app.use('/api', apiLimiter);

// ── Routes ────────────────────────────────────────────────
app.use('/api/claude', claudeRouter);
app.use('/api/history', historyRouter);

// ── Health Check ──────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── 404 handler ───────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── Global error handler ──────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 FocusFlow backend running on http://localhost:${PORT}`);
  console.log(`   CORS origin: ${allowedOrigins.join(', ')}`);
  console.log(`   Anthropic key: ${process.env.ANTHROPIC_API_KEY ? '✅ set' : '❌ MISSING – set ANTHROPIC_API_KEY in .env'}\n`);
});
