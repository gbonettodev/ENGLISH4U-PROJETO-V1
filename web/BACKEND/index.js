require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();
const questaoRoutes = require('./routes/api');
const authRoutes = require('./routes/authRoutes');

const configuredOrigins = (process.env.WEB_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const developmentOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
];
const allowedOrigins = new Set([...configuredOrigins, ...developmentOrigins]);

function isLocalDevelopmentOrigin(origin) {
  try {
    const url = new URL(origin);
    const port = Number(url.port);
    if (url.protocol !== 'http:') return false;

    const isLocalhost = ['localhost', '127.0.0.1'].includes(url.hostname);
    const isPrivateIpv4 = /^(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})$/.test(url.hostname);
    const isVitePort = port >= 5173 && port <= 5199;
    const isExpoPort = port >= 8081 && port <= 8099;

    return (isLocalhost && (isVitePort || isExpoPort))
      || (isPrivateIpv4 && isExpoPort);
  } catch {
    return false;
  }
}

app.disable('x-powered-by');
app.use(cors({
  origin(origin, callback) {
    // React Native requests normally do not send an Origin header.
    if (!origin || allowedOrigins.has(origin) || isLocalDevelopmentOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origem não autorizada pela política CORS.'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.get('/', (_req, res) => {
  res.json({ name: 'English4U API', status: 'online' });
});

app.get('/health', async (_req, res) => {
  try {
    const supabase = require('./config/supabaseRest');
    await supabase.check();
    return res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check Supabase error:', error.message);
    return res.status(503).json({ status: 'degraded', database: 'unavailable' });
  }
});

app.use('/api', questaoRoutes);
app.use('/auth', authRoutes);

app.use((_req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

app.use((error, _req, res, _next) => {
  if (error.message === 'Origem não autorizada pela política CORS.') {
    return res.status(403).json({ erro: 'Origem não autorizada.' });
  }
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ erro: 'O corpo da requisição contém JSON inválido.' });
  }
  console.error('Erro não tratado na API:', error.message);
  return res.status(500).json({ erro: 'Ocorreu um erro interno. Tente novamente.' });
});

module.exports = app;
