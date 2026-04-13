const express = require('express');
const { db } = require('../config/database');
const { auth } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/inquiries
 * Create a new inquiry (guests allowed)
 */
router.post('/', async (req, res) => {
  try {
    const {
      listing_id,
      message,
      event_date,
      guest_count,
      guest_name,
      guest_email
    } = req.body;

    // Basic validation
    if (!listing_id || !message) {
      return res.status(400).json({ error: 'Listing ID and message are required' });
    }

    // If not logged in, require guest_name & guest_email
    let user_id = null;
    if (req.user) {
      user_id = req.user.userId;
    } else {
      if (!guest_name || !guest_email) {
        return res.status(400).json({ error: 'Name and email are required for guests' });
      }
    }

    // Fetch vendor_id from listing
    const [listingRows] = await db.query(
      'SELECT vendor_id FROM listings WHERE id = ?',
      [listing_id]
    );
    if (!listingRows.length) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    const vendor_id = listingRows[0].vendor_id;

    // Insert inquiry
    const [result] = await db.query(
      `INSERT INTO inquiries 
        (listing_id, user_id, vendor_id, message, event_date, guest_count, guest_name, guest_email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        listing_id,
        user_id,
        vendor_id,
        message,
        event_date || null,
        guest_count || null,
        guest_name || null,
        guest_email || null
      ]
    );

    res.status(201).json({
      message: 'Inquiry sent successfully',
      inquiry_id: result.insertId
    });
  } catch (err) {
    console.error('❌ Inquiry creation error:', err);
    res.status(500).json({ error: err.message || 'Database error' });
  }
});

/**
 * GET /api/inquiries/vendor/inquiries
 * Get inquiries for logged-in vendor
 */
router.get('/vendor/inquiries', auth, async (req, res) => {
  try {
    const [vendorRows] = await db.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [req.user.userId]
    );
    if (!vendorRows.length) {
      return res.status(404).json({ error: 'Vendor profile not found' });
    }
    const vendorId = vendorRows[0].id;

    const [inquiries] = await db.query(
      `SELECT i.*, 
              l.title AS listing_title, 
              u.full_name AS user_name, 
              u.email AS user_email, 
              u.phone AS user_phone,
              i.guest_name, 
              i.guest_email
       FROM inquiries i
       JOIN listings l ON i.listing_id = l.id
       LEFT JOIN users u ON i.user_id = u.id
       WHERE i.vendor_id = ?
       ORDER BY i.created_at DESC`,
      [vendorId]
    );

    res.json({ inquiries });
  } catch (err) {
    console.error('❌ Vendor inquiries fetch error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

/**
 * GET /api/inquiries/my-inquiries
 * Get inquiries for logged-in user
 */
router.get('/my-inquiries', auth, async (req, res) => {
  try {
    const [inquiries] = await db.query(
      `SELECT i.*, l.title AS listing_title, v.business_name AS vendor_name
       FROM inquiries i
       JOIN listings l ON i.listing_id = l.id
       JOIN vendors v ON i.vendor_id = v.id
       WHERE i.user_id = ?
       ORDER BY i.created_at DESC`,
      [req.user.userId]
    );

    res.json({ inquiries });
  } catch (err) {
    console.error('❌ User inquiries fetch error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

/**
 * PUT /api/inquiries/:id/status
 * Update inquiry status (vendor only)
 */
router.put('/:id/status', auth, async (req, res) => {
  try {
    const inquiryId = req.params.id;
    const { status } = req.body;

    if (!['pending', 'contacted', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const [vendorRows] = await db.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [req.user.userId]
    );
    if (!vendorRows.length) {
      return res.status(404).json({ error: 'Vendor profile not found' });
    }
    const vendorId = vendorRows[0].id;

    const [result] = await db.query(
      `UPDATE inquiries
       SET status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND vendor_id = ?`,
      [status, inquiryId, vendorId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ error: 'Inquiry not found or unauthorized' });
    }

    res.json({ message: 'Inquiry status updated successfully' });
  } catch (err) {
    console.error('❌ Update inquiry status error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
