const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { PrismaClient } = require('@prisma/client');
const redis = require('../utils/redis');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_ ]+$/),
  password: z.string().min(8).max(100)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

function generateTokens(userId) {
  const accessToken = jwt.sign({ userId, type: 'access' }, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY
  });
  const refreshToken = jwt.sign({ userId, type: 'refresh' }, JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRY
  });
  return { accessToken, refreshToken };
}

function getInitials(username) {
  return username.slice(0, 2).toUpperCase();
}

const avatarColors = [
  '#7F77DD', '#1D9E75', '#D85A30', '#BA7517',
  '#4A90D9', '#8B5CF6', '#EC4899', '#14B8A6'
];

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const body = registerSchema.parse(req.body);

    // Check existing user
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: body.email }, { username: body.username }]
      }
    });
    if (existing) {
      const field = existing.email === body.email ? 'email' : 'username';
      return res.status(409).json({ error: `${field} already taken` });
    }

    const passwordHash = await bcrypt.hash(body.password, 12);
    const avatarColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];
    const avatarInitials = getInitials(body.username);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        username: body.username,
        passwordHash,
        avatarColor,
        avatarInitials
      }
    });

    const { accessToken, refreshToken } = generateTokens(user.id);

    // Cache session in Redis
    await redis.setex(`session:${user.id}`, 7 * 24 * 60 * 60, JSON.stringify({
      id: user.id,
      username: user.username,
      avatarColor: user.avatarColor,
      avatarInitials: user.avatarInitials
    }));

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    logger.info('User registered', { userId: user.id, username: user.username });

    res.status(201).json({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatarColor: user.avatarColor,
        avatarInitials: user.avatarInitials
      }
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
    logger.error('Register error', { error: err.message });
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const body = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const { accessToken, refreshToken } = generateTokens(user.id);

    await redis.setex(`session:${user.id}`, 7 * 24 * 60 * 60, JSON.stringify({
      id: user.id,
      username: user.username,
      avatarColor: user.avatarColor,
      avatarInitials: user.avatarInitials
    }));

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    logger.info('User logged in', { userId: user.id });

    res.json({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatarColor: user.avatarColor,
        avatarInitials: user.avatarInitials
      }
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
    logger.error('Login error', { error: err.message });
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ error: 'No refresh token' });

    const payload = jwt.verify(token, JWT_REFRESH_SECRET);
    if (payload.type !== 'refresh') throw new Error('Invalid token type');

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) return res.status(401).json({ error: 'User not found' });

    const { accessToken, refreshToken } = generateTokens(user.id);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({ accessToken });
  } catch (err) {
    res.clearCookie('refreshToken');
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

// POST /auth/logout
router.post('/logout', async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      const payload = jwt.decode(token);
      if (payload?.userId) {
        await redis.del(`session:${payload.userId}`);
      }
    }
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Logout failed' });
  }
});

// GET /auth/live-users
router.get('/live-users', async (req, res) => {
  try {
    const keys = await redis.keys('session:*');
    res.json({ liveUserCount: keys.length });
  } catch (err) {
    logger.error('Failed to get live users', { error: err.message });
    res.status(500).json({ error: 'Failed to fetch live user count' });
  }
});

module.exports = router;
