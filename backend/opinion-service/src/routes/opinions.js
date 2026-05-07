const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const redis = require('../utils/redis');
const logger = require('../utils/logger');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();
const NLP_URL = process.env.NLP_SERVICE_URL || 'http://localhost:8000';

const createOpinionSchema = z.object({
  content: z.string().min(10).max(500),
  topicTag: z.string().min(2).max(50)
});

// GET /opinions/feed
router.get('/feed', async (req, res) => {
  try {
    const cursor = req.query.cursor;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const tab = req.query.tab || 'all'; // 'all', 'foryou', 'following'

    const opinions = await prisma.opinion.findMany({
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true, username: true, avatarColor: true, avatarInitials: true
          }
        },
        _count: { select: { comments: true, debateRooms: true } }
      }
    });

    let nextCursor = null;
    if (opinions.length > limit) {
      nextCursor = opinions[limit].id;
      opinions.pop();
    }

    res.json({ opinions, nextCursor });
  } catch (err) {
    logger.error('Feed error', { error: err.message });
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
});

// GET /opinions/:id
router.get('/:id', async (req, res) => {
  try {
    const opinion = await prisma.opinion.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: { id: true, username: true, avatarColor: true, avatarInitials: true }
        },
        _count: { select: { comments: true } }
      }
    });
    if (!opinion) return res.status(404).json({ error: 'Opinion not found' });
    res.json(opinion);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch opinion' });
  }
});

// POST /opinions
router.post('/', authenticate, async (req, res) => {
  try {
    const body = createOpinionSchema.parse(req.body);

    // Create opinion with default sentiment
    const opinion = await prisma.opinion.create({
      data: {
        content: body.content,
        topicTag: body.topicTag,
        userId: req.user.id,
        sentimentScore: 0,
        sentimentLabel: 'Neutral'
      },
      include: {
        user: {
          select: { id: true, username: true, avatarColor: true, avatarInitials: true }
        },
        _count: { select: { comments: true } }
      }
    });

    // Update trending in Redis
    await redis.zincrby(`trending:${body.topicTag}`, 1, body.topicTag);
    await redis.expire(`trending:${body.topicTag}`, 86400);

    // Async NLP analysis
    setImmediate(async () => {
      try {
        const { data } = await axios.post(`${NLP_URL}/analyze`, { text: body.content }, {
          timeout: 10000
        });
        await prisma.opinion.update({
          where: { id: opinion.id },
          data: {
            sentimentScore: data.sentimentScore,
            sentimentLabel: data.sentimentLabel
          }
        });
        // Broadcast update via Redis
        await redis.publish('feed:update', JSON.stringify({
          type: 'opinion_analyzed',
          opinionId: opinion.id,
          sentimentScore: data.sentimentScore,
          sentimentLabel: data.sentimentLabel
        }));
      } catch (err) {
        logger.warn('NLP analysis failed', { opinionId: opinion.id, error: err.message });
      }
    });

    // Broadcast new opinion
    await redis.publish('feed:update', JSON.stringify({
      type: 'new_opinion',
      opinion
    }));

    res.status(201).json(opinion);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
    logger.error('Create opinion error', { error: err.message });
    res.status(500).json({ error: 'Failed to create opinion' });
  }
});

// DELETE /opinions/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const opinion = await prisma.opinion.findUnique({ where: { id: req.params.id } });
    if (!opinion) return res.status(404).json({ error: 'Opinion not found' });
    if (opinion.userId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    await prisma.opinion.delete({ where: { id: req.params.id } });
    res.json({ message: 'Opinion deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete opinion' });
  }
});

// POST /opinions/:id/upvote
router.post('/:id/upvote', authenticate, async (req, res) => {
  try {
    const opinion = await prisma.opinion.update({
      where: { id: req.params.id },
      data: { upvotes: { increment: 1 } }
    });
    res.json({ upvotes: opinion.upvotes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to upvote' });
  }
});

// GET /opinions/trending
router.get('/meta/trending', async (req, res) => {
  try {
    const keys = await redis.keys('trending:*');
    const trending = [];
    for (const key of keys.slice(0, 10)) {
      const topic = key.replace('trending:', '');
      const score = await redis.zscore(key, topic);
      trending.push({ topic, count: parseFloat(score) || 0 });
    }
    trending.sort((a, b) => b.count - a.count);

    // Enrich with average sentiment
    const enriched = await Promise.all(
      trending.map(async (t) => {
        const avg = await prisma.opinion.aggregate({
          where: { topicTag: t.topic },
          _avg: { sentimentScore: true },
          _count: true
        });
        return {
          ...t,
          avgSentiment: avg._avg.sentimentScore || 0,
          opinionCount: avg._count
        };
      })
    );

    res.json(enriched);
  } catch (err) {
    logger.error('Trending error', { error: err.message });
    res.status(500).json({ error: 'Failed to fetch trending' });
  }
});

module.exports = router;
