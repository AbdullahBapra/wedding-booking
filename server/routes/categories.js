const express = require('express');
const { db } = require('../config/database');

const router = express.Router();

/**
 * GET /api/categories
 * Fetch all categories
 * Optional query parameter: ?type=venue|service|transport
 */
router.get('/', async (req, res) => {
  try {
    const { type } = req.query;

    let query = 'SELECT * FROM categories';
    const params = [];

    if (type) {
      query += ' WHERE LOWER(type) = LOWER(?)';
      params.push(type);
    }

    query += ' ORDER BY name ASC';

    const [categories] = await db.query(query, params);

    res.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
