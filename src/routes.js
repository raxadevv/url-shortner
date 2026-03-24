const express = require('express');
const router = express.Router();
const pool = require('./db');
const { nanoid } = require('nanoid');

// POST /shorten
router.post('/shorten', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    new URL(url);
  } catch {
    return res.status(400).json({ error: 'Invalid URL format' });
  }

  const code = nanoid(6);

  try {
    const result = await pool.query(
      `INSERT INTO urls (code, original)
       VALUES ($1, $2)
       RETURNING id, code, original, created_at`,
      [code, url]
    );

    const saved = result.rows[0];

    res.status(201).json({
      id:         saved.id,
      short_url:  `http://localhost:3000/${saved.code}`,
      original:   saved.original,
      created_at: saved.created_at
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// GET /stats/:code  ← must be BEFORE /:code
router.get('/stats/:code', async (req, res) => {
  const { code } = req.params;

  try {
    const result = await pool.query(
      `SELECT code, original, clicks, created_at 
       FROM urls WHERE code = $1`,
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    const row = result.rows[0];

    res.json({
      code:       row.code,
      short_url:  `http://localhost:3000/${row.code}`,
      original:   row.original,
      clicks:     row.clicks,
      created_at: row.created_at
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// GET /:code  ← wildcard, always last
router.get('/:code', async (req, res) => {
  const { code } = req.params;

  try {
    const result = await pool.query(
      `SELECT original FROM urls WHERE code = $1`,
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    const { original } = result.rows[0];

    await pool.query(
      `UPDATE urls SET clicks = clicks + 1 WHERE code = $1`,
      [code]
    );

    res.redirect(302, original);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;