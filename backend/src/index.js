require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const researchRouter = require('./routes/research');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(morgan('dev'));

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/research', researchRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// ── Global Error Handler ───────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';
  console.error(`[Error] ${status} — ${message}`, err.stack);
  res.status(status).json({ error: message, status });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[Server] Agente de Jurisprudencia corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;
