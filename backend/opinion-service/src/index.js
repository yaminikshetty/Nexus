const express = require('express');
const cors = require('cors');
const { register } = require('prom-client');
const logger = require('./utils/logger');
const opinionRoutes = require('./routes/opinions');
const commentRoutes = require('./routes/comments');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));
app.use(express.json());

app.use('/opinions', opinionRoutes);
app.use('/', commentRoutes);

app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', service: 'opinion-service' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', error: err.message });
  }
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.send(await register.metrics());
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message });
  res.status(500).json({ error: 'Internal server error' });
});

require('./utils/mongodb');
const neo4jClient = require('./utils/neo4j');

async function startServer() {
  await prisma.$connect();
  logger.info('Connected to PostgreSQL');
  await neo4jClient.connect();
  app.listen(PORT, () => logger.info(`Opinion service on port ${PORT}`));
}

startServer().catch((err) => {
  logger.error('Startup failed', { error: err.message });
  process.exit(1);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
