const express = require('express');
const { db } = require('../config/database');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

/**
 * 🟩 Get Admin Dashboard Stats
 */
router.get('/dashboard', auth, requireRole(['admin']), async (req, res) => {
  try {
    const [stats] = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'user') AS total_users,
        (SELECT COUNT(*) FROM vendors) AS total_vendors,
        (SELECT COUNT(*) FROM listings) AS total_listings,
        (SELECT COUNT(*) FROM reviews) AS total_reviews,
        (SELECT COUNT(*) FROM inquiries) AS total_inquiries,
        (SELECT COUNT(*) FROM vendors WHERE status = 'pending') AS pending_vendors
    `);
    res.json({ stats: stats[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

router.get('/vendors', auth, requireRole(['admin']), async (req, res) => {
  try {
    const [vendors] = await db.query(`
      SELECT v.*, u.full_name AS user_name, u.email AS user_email
      FROM vendors v
      JOIN users u ON v.user_id = u.id
      ORDER BY v.created_at DESC
    `);
    res.json({ vendors });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});


/**
 * 🟩 Update Vendor Status (approve / reject)
 */
router.put('/vendors/:id/status', auth, requireRole(['admin']), async (req, res) => {
  const vendorId = req.params.id;
  const { status } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const [result] = await db.query(
      `UPDATE vendors SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [status, vendorId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }

    res.json({ message: 'Vendor status updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update vendor status' });
  }
});

/**
 * 🟩 Get All Listings
 */
router.get('/listings', auth, requireRole(['admin']), async (req, res) => {
  try {
    const [listings] = await db.query(`
      SELECT l.*, v.business_name AS vendor_name, c.name AS category_name
      FROM listings l
      JOIN vendors v ON l.vendor_id = v.id
      JOIN categories c ON l.category_id = c.id
      ORDER BY l.created_at DESC
    `);

    // Parse JSON fields
    const formatted = listings.map(l => ({
      ...l,
      images: l.images ? JSON.parse(l.images) : [],
      amenities: l.amenities ? JSON.parse(l.amenities) : []
    }));

    res.json({ listings: formatted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

/**
 * 🟩 Update Listing Status (active / inactive / suspended)
 */

router.put('/listings/:id/status', auth, requireRole(['admin']), async (req, res) => {
  const listingId = req.params.id;
  const { status } = req.body;

  if (!['active', 'inactive', 'suspended'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const [result] = await db.query(
      `UPDATE listings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [status, listingId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.json({ message: 'Listing status updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update listing status' });
  }
});

/**
 * 🟩 Get All Reviews
 */
router.get('/reviews', auth, requireRole(['admin']), async (req, res) => {
  try {
    const [reviews] = await db.query(`
      SELECT r.*, u.full_name AS user_name, l.title AS listing_title
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      JOIN listings l ON r.listing_id = l.id
      ORDER BY r.created_at DESC
    `);
    res.json({ reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
