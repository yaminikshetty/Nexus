const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

// POST /debates
router.post('/', authenticate, async (req, res) => {
  try {
    const { opinionId, title } = req.body;
    if (!opinionId || !title) {
      return res.status(400).json({ error: 'opinionId and title are required' });
    }

    const opinion = await prisma.opinion.findUnique({ where: { id: opinionId } });
    if (!opinion) return res.status(404).json({ error: 'Opinion not found' });

    const room = await prisma.debateRoom.create({
      data: {
        opinionId,
        title,
        createdById: req.user.id,
        isLive: true,
        watcherCount: 0
      },
      include: {
        opinion: {
          include: {
            user: { select: { id: true, username: true, avatarColor: true, avatarInitials: true } }
          }
        },
        createdBy: { select: { id: true, username: true } }
      }
    });

    logger.info('Debate room created', { roomId: room.id, opinionId });
    res.status(201).json(room);
  } catch (err) {
    logger.error('Create debate error', { error: err.message });
    res.status(500).json({ error: 'Failed to create debate room' });
  }
});

// GET /debates/:id
router.get('/:id', async (req, res) => {
  try {
    const room = await prisma.debateRoom.findUnique({
      where: { id: req.params.id },
      include: {
        opinion: {
          include: {
            user: { select: { id: true, username: true, avatarColor: true, avatarInitials: true } }
          }
        },
        createdBy: { select: { id: true, username: true } },
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 100,
          include: {
            user: { select: { id: true, username: true, avatarColor: true, avatarInitials: true } }
          }
        }
      }
    });

    if (!room) return res.status(404).json({ error: 'Debate room not found' });
    res.json(room);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch debate room' });
  }
});

// GET /debates (list active rooms)
router.get('/', async (req, res) => {
  try {
    const rooms = await prisma.debateRoom.findMany({
      where: { isLive: true },
      orderBy: { watcherCount: 'desc' },
      take: 20,
      include: {
        opinion: {
          select: { id: true, content: true, topicTag: true }
        },
        _count: { select: { messages: true } }
      }
    });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch debates' });
  }
});

module.exports = router;
