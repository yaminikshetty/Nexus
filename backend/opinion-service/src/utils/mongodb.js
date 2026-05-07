const mongoose = require('mongoose');
const logger = require('./logger');

const MONGODB_URL = process.env.MONGODB_URL || 'mongodb://localhost:27017/nexus_analytics';

mongoose.connect(MONGODB_URL)
  .then(() => logger.info('Connected to MongoDB'))
  .catch(err => logger.error('MongoDB connection error', { error: err.message }));

const opinionVectorSchema = new mongoose.Schema({
  opinionId: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  topic: { type: String, required: true },
  vector: { type: [Number], required: true }, // 384-dimensional vector
  createdAt: { type: Date, default: Date.now }
});

const OpinionVector = mongoose.model('OpinionVector', opinionVectorSchema);

module.exports = { mongoose, OpinionVector };
