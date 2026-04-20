const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const NodeCache = require('node-cache');
const translationService = require('./services/translationService');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Initialize cache (expires in 24 hours, checked every hour)
const cache = new NodeCache({ stdTTL: 86400, checkperiod: 3600 });

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate Limiting: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

/**
 * Translation Endpoint
 * Body: { text, from, to }
 */
app.post('/api/translate', async (req, res) => {
  const { text, from, to } = req.body;

  if (!text || !from || !to) {
    return res.status(400).json({ error: 'Text, from, and to languages are required.' });
  }

  // Create a cache key based on input
  const cacheKey = Buffer.from(`${text}_${from}_${to}`).toString('base64');
  const cachedResult = cache.get(cacheKey);

  if (cachedResult) {
    console.log('Serving from cache:', text.substring(0, 20) + '...');
    return res.json(cachedResult);
  }

  try {
    const result = await translationService.translate(text, from, to);
    
    // Store in cache
    cache.set(cacheKey, result);
    
    res.json(result);
  } catch (error) {
    console.error('API Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(port, () => {
  console.log(`🚀 Translator Server running at http://localhost:${port}`);
});
