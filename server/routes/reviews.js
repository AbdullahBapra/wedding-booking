const express = require('express');
const { db } = require('../config/database'); // MySQL2 promise pool

const router = express.Router();

/**
 * CREATE review (no auth, public)
 * Body: listing_id, rating (1-5), comment, user_name
 */
router.post('/', async (req, res) => {
  try {
    const { listing_id, rating, comment, user_name } = req.body;

    // Validate required fields
    if (!listing_id || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Valid listing ID and rating (1-5) are required' });
    }

    // Use either logged-in user ID or guest name
    const userId = req.user?.id || null; // req.user will exist if logged in
    const guestName = user_name || null;

    // Check at least one identifier exists
    if (!userId && !guestName) {
      return res.status(400).json({ error: 'User name is required for guests' });
    }

    const [result] = await db.query(
      'INSERT INTO reviews (listing_id, user_id, rating, comment, guest_name) VALUES (?, ?, ?, ?, ?)',
      [listing_id, userId, rating, comment, guestName]
    );

    res.status(201).json({
      message: 'Review created successfully',
      review_id: result.insertId
    });
  } catch (err) {
    console.error('❌ Create review error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});


/**
 * UPDATE review (no auth)
 */
router.put('/:id', async (req, res) => {
  try {
    const reviewId = req.params.id;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Valid rating (1-5) is required' });
    }

    const [result] = await db.query(
      'UPDATE reviews SET rating = ?, comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [rating, comment, reviewId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }

    res.json({ message: 'Review updated successfully' });
  } catch (err) {
    console.error('❌ Update review error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

/**
 * DELETE review (no auth)
 */
router.delete('/:id', async (req, res) => {
  try {
    const reviewId = req.params.id;

    const [result] = await db.query(
      'DELETE FROM reviews WHERE id = ?',
      [reviewId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }

    res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    console.error('❌ Delete review error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

/**
 * GET all reviews for a listing
 */
router.get('/listing/:listing_id', async (req, res) => {
  try {
    const { listing_id } = req.params;

    const [reviews] = await db.query(
      `SELECT r.*, l.title AS listing_title
       FROM reviews r
       JOIN listings l ON r.listing_id = l.id
       WHERE r.listing_id = ?
       ORDER BY r.created_at DESC`,
      [listing_id]
    );

    res.json({ reviews });
  } catch (err) {
    console.error('❌ Fetch listing reviews error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

/**
 * GET all reviews (optional, for admin or public)
 */
router.get('/', async (req, res) => {
  try {
    const [reviews] = await db.query(
      `SELECT r.*, l.title AS listing_title
       FROM reviews r
       JOIN listings l ON r.listing_id = l.id
       ORDER BY r.created_at DESC`
    );

    res.json({ reviews });
  } catch (err) {
    console.error('❌ Fetch all reviews error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
