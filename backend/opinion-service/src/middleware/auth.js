const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.type !== 'access') throw new Error('Invalid token type');
    req.user = { id: payload.userId };
    next();
  } catch (err) {
    logger.warn('Auth failed', { error: err.message });
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { authenticate };
