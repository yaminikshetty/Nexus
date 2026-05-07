const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const Redis = require('ioredis');
const axios = require('axios');
const logger = require('./utils/logger');
const debateRoutes = require('./routes/debates');

const app = express();
const server = http.createServer(app);
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3002;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const NLP_URL = process.env.NLP_SERVICE_URL || 'http://localhost:8000';

// Redis pub/sub clients
const redisPub = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const redisSub = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));
app.use(express.json());

// Attach prisma + redis to app for routes
app.locals.prisma = prisma;
app.locals.redisPub = redisPub;

app.use('/debates', debateRoutes);

app.get('/health', async (req, res) => {
  res.json({ status: 'ok', service: 'debate-service' });
});

// ─── WebSocket Server ─────────────────────────────────────────
const wss = new WebSocket.Server({ server, path: '/ws/debates' });

// Map: roomId -> Set of WebSocket clients
const rooms = new Map();
// Map: ws -> { userId, username, roomId, side }
const clients = new Map();

function broadcast(roomId, message, excludeWs = null) {
  const roomClients = rooms.get(roomId);
  if (!roomClients) return;
  const data = JSON.stringify(message);
  roomClients.forEach((ws) => {
    if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  });
}

function broadcastWatcherCount(roomId) {
  const count = rooms.get(roomId)?.size || 0;
  broadcast(roomId, { type: 'user_count_update', roomId, count });
}

// Redis subscriber for cross-service messages
async function subscribeToRoom(roomId) {
  const channel = `debate:room:${roomId}`;
  if (!redisSub.listenerCount(channel)) {
    await redisSub.subscribe(channel);
  }
}

redisSub.on('message', (channel, message) => {
  const roomId = channel.replace('debate:room:', '');
  try {
    const data = JSON.parse(message);
    broadcast(roomId, data);
  } catch (e) {
    logger.error('Redis message parse error', { error: e.message });
  }
});

wss.on('connection', (ws, req) => {
  logger.info('WebSocket connection established');

  ws.on('message', async (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid JSON' }));
      return;
    }

    switch (msg.type) {
      case 'join_room': {
        // Authenticate
        let user = null;
        try {
          const payload = jwt.verify(msg.token, JWT_SECRET);
          user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: { id: true, username: true, avatarColor: true, avatarInitials: true }
          });
        } catch {
          // Allow anonymous watchers
          user = { id: `anon-${Date.now()}`, username: 'Guest', avatarColor: '#9B9B9B', avatarInitials: 'GU' };
        }

        const { roomId } = msg;
        clients.set(ws, { ...user, roomId, side: msg.side || 'WATCHING' });

        if (!rooms.has(roomId)) rooms.set(roomId, new Set());
        rooms.get(roomId).add(ws);

        await subscribeToRoom(roomId);

        // Load recent messages
        const recentMessages = await prisma.debateMessage.findMany({
          where: { roomId },
          orderBy: { createdAt: 'asc' },
          take: 50,
          include: {
            user: { select: { id: true, username: true, avatarColor: true, avatarInitials: true } }
          }
        });

        ws.send(JSON.stringify({ type: 'room_joined', roomId, user, recentMessages }));
        broadcastWatcherCount(roomId);

        // Update watcher count in DB
        await prisma.debateRoom.update({
          where: { id: roomId },
          data: { watcherCount: rooms.get(roomId).size }
        }).catch(() => {});

        break;
      }

      case 'send_message': {
        const clientInfo = clients.get(ws);
        if (!clientInfo) {
          ws.send(JSON.stringify({ type: 'error', message: 'Not in a room' }));
          return;
        }

        const { content, side } = msg;
        if (!content || content.trim().length === 0) return;

        // Score message with NLP
        let logicScore = 0.5;
        let toxicityScore = 0.1;
        try {
          const { data } = await axios.post(`${NLP_URL}/score-message`, { text: content }, {
            timeout: 5000
          });
          logicScore = data.logicScore;
          toxicityScore = data.toxicityScore;
        } catch {
          // Use defaults on NLP failure
        }

        // Save to DB
        let dbMessage = null;
        if (!clientInfo.id.startsWith('anon-')) {
          try {
            dbMessage = await prisma.debateMessage.create({
              data: {
                roomId: clientInfo.roomId,
                userId: clientInfo.id,
                content: content.trim(),
                side: side || clientInfo.side || 'WATCHING',
                logicScore,
                toxicityScore
              }
            });
          } catch (err) {
            logger.error('Failed to save message', { error: err.message });
          }
        }

        const outMessage = {
          type: 'new_message',
          id: dbMessage?.id || `tmp-${Date.now()}`,
          roomId: clientInfo.roomId,
          content: content.trim(),
          side: side || 'WATCHING',
          logicScore,
          toxicityScore,
          createdAt: new Date().toISOString(),
          user: {
            id: clientInfo.id,
            username: clientInfo.username,
            avatarColor: clientInfo.avatarColor,
            avatarInitials: clientInfo.avatarInitials
          }
        };

        // Broadcast via Redis pub/sub for multi-instance support
        await redisPub.publish(
          `debate:room:${clientInfo.roomId}`,
          JSON.stringify(outMessage)
        );

        break;
      }

      case 'leave_room': {
        const clientInfo = clients.get(ws);
        if (clientInfo?.roomId) {
          rooms.get(clientInfo.roomId)?.delete(ws);
          broadcastWatcherCount(clientInfo.roomId);
          await prisma.debateRoom.update({
            where: { id: clientInfo.roomId },
            data: { watcherCount: rooms.get(clientInfo.roomId)?.size || 0 }
          }).catch(() => {});
        }
        clients.delete(ws);
        break;
      }
    }
  });

  ws.on('close', async () => {
    const clientInfo = clients.get(ws);
    if (clientInfo?.roomId) {
      rooms.get(clientInfo.roomId)?.delete(ws);
      broadcastWatcherCount(clientInfo.roomId);
      await prisma.debateRoom.update({
        where: { id: clientInfo.roomId },
        data: { watcherCount: rooms.get(clientInfo.roomId)?.size || 0 }
      }).catch(() => {});
    }
    clients.delete(ws);
  });

  ws.on('error', (err) => logger.error('WebSocket error', { error: err.message }));
});

async function startServer() {
  await prisma.$connect();
  logger.info('Connected to PostgreSQL');
  server.listen(PORT, () => logger.info(`Debate service on port ${PORT} (HTTP + WS)`));
}

startServer().catch((err) => {
  logger.error('Startup failed', { error: err.message });
  process.exit(1);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  redisPub.disconnect();
  redisSub.disconnect();
  process.exit(0);
});
