const assert = require('assert');
const express = require('express');
const request = require('supertest');
const { createRateLimiter } = require('../middleware/rateLimiter');

const app = express();
app.use(express.json());
app.use(createRateLimiter({ windowMs: 60000, max: 2 }));
app.get('/health', (req, res) => res.status(200).json({ ok: true }));

describe('rate limiter', () => {
  it('should allow a small number of requests and then throttle', async () => {
    await request(app).get('/health').expect(200);
    await request(app).get('/health').expect(200);
    const response = await request(app).get('/health');
    assert.strictEqual(response.status, 429);
  });
});
