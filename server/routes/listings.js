const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../config/database'); // MySQL2 promise pool
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// 🟢 Safe JSON helper
function safeJSON(value, fallback = []) {
  if (!value) return fallback;
  if (Array.isArray(value)) return value;
  try {
    // If value is a string but not a JSON array/object, wrap as array
    if (typeof value === 'string' && value[0] !== '[' && value[0] !== '{') {
      return [value];
    }
    return JSON.parse(value);
  } catch (err) {
    console.warn("⚠️ Invalid JSON in DB:", value);
    return fallback;
  }
}

// Slugify function
function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, '-') // Replace spaces and non-word chars with -
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing -
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      '-' +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  }
});

// ================================
// GET /api/listings - Get all
// ================================
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      category,
      city,
      type,
      search,
      capacity,
      price_range,
      limit = 10,
      offset = 0
    } = req.query;

    let query = `
      SELECT l.*, v.business_name AS vendor_name, c.name AS category_name, c.type AS category_type,
             AVG(r.rating) AS avg_rating, COUNT(r.id) AS review_count
      FROM listings l
      JOIN vendors v ON l.vendor_id = v.id
      JOIN categories c ON l.category_id = c.id
      LEFT JOIN reviews r ON l.id = r.listing_id AND r.status = 'approved'
      WHERE l.status = 'active'
    `;
    const params = [];

    if (category) {
      if (!isNaN(category)) query += ' AND l.category_id = ?', params.push(category);
      else query += ' AND c.name = ?', params.push(category);
    }
    if (city) query += ' AND l.city LIKE ?', params.push(`%${city}%`);
    if (type) query += ' AND c.type = ?', params.push(type);
    if (capacity) query += ' AND l.capacity >= ?', params.push(capacity);
    if (price_range) query += ' AND l.price_range = ?', params.push(price_range);
    if (search)
      query += ' AND (l.title LIKE ? OR l.description LIKE ?)',
        params.push(`%${search}%`, `%${search}%`);

    query += ' GROUP BY l.id ORDER BY l.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [listings] = await db.query(query, params);

    const formattedListings = listings.map((l) => ({
      ...l,
      images: safeJSON(l.images, []),
      amenities: safeJSON(l.amenities , []),
      not_available_dates: safeJSON(l.not_available_dates, []),
      phones: safeJSON(l.phones, []), // ✅ phones added
      avg_rating: l.avg_rating ? parseFloat(l.avg_rating).toFixed(1) : '0.0'
    }));

    res.json({ listings: formattedListings });
  } catch (err) {
    console.error('❌ Listings fetch error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ================================
// GET /api/listings/:id - Single
// ================================
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const id = req.params.id;

    const [listings] = await db.query(
      `SELECT l.*, v.business_name AS vendor_name, v.phone AS vendor_phone, v.email AS vendor_email,
              c.name AS category_name, c.type AS category_type,
              AVG(r.rating) AS avg_rating, COUNT(r.id) AS review_count
       FROM listings l
       JOIN vendors v ON l.vendor_id = v.id
       JOIN categories c ON l.category_id = c.id
       LEFT JOIN reviews r ON l.id = r.listing_id AND r.status = 'approved'
       WHERE l.id = ? AND l.status = 'active'
       GROUP BY l.id`,
      [id]
    );

    if (!listings || listings.length === 0)
      return res.status(404).json({ error: 'Listing not found' });
    const listing = listings[0];

    const [reviews] = await db.query(
      `SELECT r.*, u.full_name AS user_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.listing_id = ? AND r.status = 'approved'
       ORDER BY r.created_at DESC`,
      [listing.id]
    );

    const formattedListing = {
      ...listing,
      images: safeJSON(listing.images, []),
      amenities: safeJSON(listing.amenities, []),
      not_available_dates: safeJSON(listing.not_available_dates, []),
      phones: safeJSON(listing.phones, []),
      avg_rating: listing.avg_rating
        ? parseFloat(listing.avg_rating).toFixed(1)
        : '0.0',
      reviews
    };

    res.json({ listing: formattedListing });
  } catch (err) {
    console.error('❌ Single listing fetch error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ================================
// POST /api/listings - Create
// ================================
router.post('/', auth, upload.array('images', 5), async (req, res) => {
  try {
    const {
      category_id,
      title,
      description,
      capacity,
      price_range,
      location,
      city,
      state,
      amenities,
      not_available_dates,
      phones 
    } = req.body;

    if (!category_id || !title || !description)
      return res.status(400).json({ error: 'Required fields missing' });

    const [vendorRows] = await db.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [req.user.userId]
    );
    if (!vendorRows || vendorRows.length === 0)
      return res.status(404).json({ error: 'Vendor profile not found' });
    const vendorId = vendorRows[0].id;

    const imageUrls = req.files
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    const amenitiesArray = safeJSON(amenities, []);
    const notAvailableArray = safeJSON(not_available_dates, []);
    const phonesArray = safeJSON(phones, []); // ✅ phones
    const id = slugify(title);

    const [result] = await db.query(
      `INSERT INTO listings (vendor_id, category_id, title, id, description, capacity, price_range, location, city, state, amenities, images, not_available_dates, phones)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,

      [
        vendorId,
        Number(category_id),
        title,
        id, // ✅
        description,
        capacity || null,
        price_range || null,
        location || null,
        city || null,
        state || null,
        JSON.stringify(amenitiesArray),
        JSON.stringify(imageUrls),
        JSON.stringify(notAvailableArray),
        JSON.stringify(phonesArray)
      ]
    );

    res
      .status(201)
      .json({ message: 'Listing created successfully', listing_id: result.insertId });
  } catch (err) {
    console.error('❌ Listing creation error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ================================
// PUT /api/listings/:id - Update
// ================================
router.put('/:id', auth, upload.array('images', 5), async (req, res) => {
  try {
    const listingId = req.params.id;
    const {
      category_id,
      title,
      description,
      capacity,
      price_range,
      location,
      city,
      state,
      amenities,
      not_available_dates,
      phones // ✅ new field
    } = req.body;

    const [vendorRows] = await db.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [req.user.userId]
    );
    if (!vendorRows || vendorRows.length === 0)
      return res.status(404).json({ error: 'Vendor profile not found' });
    const vendorId = vendorRows[0].id;

    const [listingRows] = await db.query(
      'SELECT images FROM listings WHERE id = ? AND vendor_id = ?',
      [listingId, vendorId]
    );
    if (!listingRows || listingRows.length === 0)
      return res.status(404).json({ error: 'Listing not found' });

    let imageUrls = safeJSON(listingRows[0].images, []);
    if (req.files && req.files.length > 0)
      imageUrls = [
        ...imageUrls,
        ...req.files.map((f) => `/uploads/${f.filename}`)
      ];

    const amenitiesArray = safeJSON(amenities, []);
    const notAvailableArray = safeJSON(not_available_dates, []);
    const phonesArray = safeJSON(phones, []); // ✅ phones
    const id = slugify(title);

    await db.query(
      `UPDATE listings
       SET category_id = ?, title = ?, id = ?, description = ?, capacity = ?, price_range = ?, location = ?, city = ?, state = ?, amenities = ?, images = ?, not_available_dates = ?, phones = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND vendor_id = ?`,
      [
        category_id,
        title,
        id, // ✅
        description,
        capacity || null,
        price_range || null,
        location || null,
        city || null,
        state || null,
        JSON.stringify(amenitiesArray),
        JSON.stringify(imageUrls),
        JSON.stringify(notAvailableArray),
        JSON.stringify(phonesArray),
        listingId,
        vendorId
      ]
    );

    res.json({ message: 'Listing updated successfully' });
  } catch (err) {
    console.error('❌ Listing update error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ================================
// DELETE /api/listings/:id
// ================================
router.delete('/:id', auth, async (req, res) => {
  try {
    const listingId = req.params.id;

    const [vendorRows] = await db.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [req.user.userId]
    );
    if (!vendorRows || vendorRows.length === 0)
      return res.status(404).json({ error: 'Vendor profile not found' });
    const vendorId = vendorRows[0].id;

    await db.query('DELETE FROM inquiries WHERE listing_id = ?', [listingId]);
    const [result] = await db.query(
      'DELETE FROM listings WHERE id = ? AND vendor_id = ?',
      [listingId, vendorId]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Listing not found' });

    res.json({ message: 'Listing and related inquiries deleted successfully' });
  } catch (err) {
    console.error('❌ Listing deletion error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ================================
// GET /api/listings/vendor/my-listings
// ================================
router.get('/vendor/my-listings', auth, async (req, res) => {
  try {
    const [vendorRows] = await db.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [req.user.userId]
    );
    if (!vendorRows || vendorRows.length === 0)
      return res.status(404).json({ error: 'Vendor profile not found' });
    const vendorId = vendorRows[0].id;

    const [listings] = await db.query(
      `SELECT l.*, c.name AS category_name, c.type AS category_type,
              AVG(r.rating) AS avg_rating, COUNT(r.id) AS review_count
       FROM listings l
       JOIN categories c ON l.category_id = c.id
       LEFT JOIN reviews r ON l.id = r.listing_id AND r.status = 'approved'
       WHERE l.vendor_id = ?
       GROUP BY l.id
       ORDER BY l.created_at DESC`,
      [vendorId]
    );

    const formattedListings = listings.map((l) => ({
      ...l,
      images: safeJSON(l.images, []),
      amenities: safeJSON(l.amenities, []),
      not_available_dates: safeJSON(l.not_available_dates, []),
      phones: safeJSON(l.phones, []), // ✅ phones
      avg_rating: l.avg_rating ? parseFloat(l.avg_rating).toFixed(1) : '0.0'
    }));

    res.json({ listings: formattedListings });
  } catch (err) {
    console.error('❌ Vendor listings fetch error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
