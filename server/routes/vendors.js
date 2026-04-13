const express = require('express');
const { db } = require('../config/database'); // MySQL2 promise pool
const { auth } = require('../middleware/auth');

const router = express.Router();

// REGISTER as vendor
router.post('/register', auth, async (req, res) => {
  try {
    const { business_name, business_type, description, address, city, state, phone, email, website } = req.body;

    if (!business_name || !business_type) {
      return res.status(400).json({ error: 'Business name and type are required' });
    }

    // Check if user exists
    const [userRows] = await db.query('SELECT id FROM users WHERE id = ?', [req.user.userId]);
    if (!userRows || userRows.length === 0) {
      return res.status(400).json({ error: 'User does not exist. Cannot create vendor profile.' });
    }

    const [result] = await db.query(
      `INSERT INTO vendors (user_id, business_name, business_type, description, address, city, state, phone, email, website)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.userId, business_name, business_type, description, address, city, state, phone, email, website]
    );

    res.status(201).json({
      message: 'Vendor profile created successfully',
      vendor_id: result.insertId
    });
  } catch (err) {
    console.error('❌ Create vendor profile error:', err);
    res.status(500).json({ error: 'Failed to create vendor profile' });
  }
});

// GET vendor profile
router.get('/profile', auth, async (req, res) => {
  try {
    const [vendor] = await db.query('SELECT * FROM vendors WHERE user_id = ?', [req.user.userId]);

    if (!vendor || vendor.length === 0) {
      return res.status(404).json({ error: 'Vendor profile not found' });
    }

    res.json({ vendor: vendor[0] });
  } catch (err) {
    console.error('❌ Get vendor profile error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// UPDATE vendor profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { business_name, business_type, description, address, city, state, phone, email, website } = req.body;

    const [result] = await db.query(
      `UPDATE vendors SET business_name = ?, business_type = ?, description = ?, address = ?, city = ?, state = ?, phone = ?, email = ?, website = ?, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`,
      [business_name, business_type, description, address, city, state, phone, email, website, req.user.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vendor profile not found or unauthorized' });
    }

    res.json({ message: 'Vendor profile updated successfully' });
  } catch (err) {
    console.error('❌ Update vendor profile error:', err);
    res.status(500).json({ error: 'Failed to update vendor profile' });
  }
});

// GET vendor dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    const [vendorRows] = await db.query('SELECT id FROM vendors WHERE user_id = ?', [req.user.userId]);

    if (!vendorRows || vendorRows.length === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }

    const vendorId = vendorRows[0].id;

    const [statsRows] = await db.query(
      `SELECT 
        (SELECT COUNT(*) FROM listings WHERE vendor_id = ?) AS total_listings,
        (SELECT COUNT(*) FROM inquiries WHERE vendor_id = ?) AS total_inquiries,
        (SELECT COUNT(*) FROM reviews WHERE listing_id IN (SELECT id FROM listings WHERE vendor_id = ?)) AS total_reviews,
        (SELECT IFNULL(AVG(rating),0) FROM reviews WHERE listing_id IN (SELECT id FROM listings WHERE vendor_id = ?)) AS avg_rating`,
      [vendorId, vendorId, vendorId, vendorId]
    );

    const stats = statsRows[0] || {
      total_listings: 0,
      total_inquiries: 0,
      total_reviews: 0,
      avg_rating: '0.0'
    };

    // Format avg_rating as string with one decimal
    stats.avg_rating = parseFloat(stats.avg_rating).toFixed(1);

    res.json({ stats });
  } catch (err) {
    console.error('❌ Vendor dashboard error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
