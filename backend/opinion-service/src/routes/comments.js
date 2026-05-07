const express = require('express');
const router = express.Router();
const { z } = require('zod');
const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

const commentSchema = z.object({
  content: z.string().min(1).max(300)
});

// GET /opinions/:id/comments
router.get('/opinions/:id/comments', async (req, res) => {
  try {
    const comments = await prisma.comment.findMany({
      where: { opinionId: req.params.id },
      orderBy: { createdAt: 'asc' },
      include: {
        user: {
          select: { id: true, username: true, avatarColor: true, avatarInitials: true }
        }
      }
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// POST /opinions/:id/comments
router.post('/opinions/:id/comments', authenticate, async (req, res) => {
  try {
    const body = commentSchema.parse(req.body);

    const opinion = await prisma.opinion.findUnique({ where: { id: req.params.id } });
    if (!opinion) return res.status(404).json({ error: 'Opinion not found' });

    const comment = await prisma.comment.create({
      data: {
        content: body.content,
        opinionId: req.params.id,
        userId: req.user.id
      },
      include: {
        user: {
          select: { id: true, username: true, avatarColor: true, avatarInitials: true }
        }
      }
    });

    res.status(201).json(comment);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

// DELETE /comments/:id
router.delete('/comments/:id', authenticate, async (req, res) => {
  try {
    const comment = await prisma.comment.findUnique({ where: { id: req.params.id } });
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.userId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    await prisma.comment.delete({ where: { id: req.params.id } });
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

// POST /comments/:id/upvote
router.post('/comments/:id/upvote', authenticate, async (req, res) => {
  try {
    const comment = await prisma.comment.update({
      where: { id: req.params.id },
      data: { upvotes: { increment: 1 } }
    });
    res.json({ upvotes: comment.upvotes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to upvote' });
  }
});

module.exports = router;
