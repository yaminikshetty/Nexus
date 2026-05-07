const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const morgan = require('morgan');
const { register } = require('prom-client');
const winston = require('winston');

const app = express();
const PORT = process.env.PORT || 3000;

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console({ format: winston.format.simple() })]
});

const SERVICES = {
  auth:    process.env.AUTH_SERVICE_URL    || 'http://localhost:3003',
  opinion: process.env.OPINION_SERVICE_URL || 'http://localhost:3001',
  debate:  process.env.DEBATE_SERVICE_URL  || 'http://localhost:3002',
};

app.use(cors({
  origin: process.env.CORS_ORIGIN || ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(morgan('combined'));

// ─── Proxy Routes ───────────────────────────────────────────────

app.use('/auth', createProxyMiddleware({
  target: SERVICES.auth,
  changeOrigin: true,
  pathRewrite: { '^/': '/auth/' },
  on: {
    error: (err, req, res) => {
      logger.error('Auth proxy error', { error: err.message });
      res.status(502).json({ error: 'Auth service unavailable' });
    }
  }
}));

app.use('/opinions', createProxyMiddleware({
  target: SERVICES.opinion,
  changeOrigin: true,
  pathRewrite: { '^/': '/opinions/' },
  on: {
    error: (err, req, res) => {
      logger.error('Opinion proxy error', { error: err.message });
      res.status(502).json({ error: 'Opinion service unavailable' });
    }
  }
}));

app.use('/comments', createProxyMiddleware({
  target: SERVICES.opinion,
  changeOrigin: true,
  pathRewrite: { '^/': '/comments/' },
  on: {
    error: (err, req, res) => {
      res.status(502).json({ error: 'Opinion service unavailable' });
    }
  }
}));

app.use('/debates', createProxyMiddleware({
  target: SERVICES.debate,
  changeOrigin: true,
  ws: true,
  pathRewrite: { '^/': '/debates/' },
  on: {
    error: (err, req, res) => {
      logger.error('Debate proxy error', { error: err.message });
      if (res && res.writeHead) {
        res.status(502).json({ error: 'Debate service unavailable' });
      }
    }
  }
}));

// Health check
app.get('/health', async (req, res) => {
  const statuses = {};
  const checks = Object.entries(SERVICES).map(async ([name, url]) => {
    try {
      const { default: fetch } = await import('node-fetch');
      const r = await fetch(`${url}/health`, { timeout: 3000 });
      statuses[name] = r.ok ? 'ok' : 'degraded';
    } catch {
      statuses[name] = 'down';
    }
  });
  await Promise.all(checks);
  res.json({ status: 'ok', gateway: 'nexus-gateway', services: statuses });
});

// Metrics
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.send(await register.metrics());
});

const server = app.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
});

// Upgrade websocket connections for debate service
server.on('upgrade', createProxyMiddleware({
  target: SERVICES.debate,
  changeOrigin: true,
  ws: true
}).upgrade);

process.on('SIGTERM', () => server.close(() => process.exit(0)));
