const express = require('express');
const { db } = require('../config/database'); // mysql2 promise pool
const router = express.Router();

/**
 * Create contacts table if it doesn't exist
 * Runs once at server start
 */
async function createContactsTable() {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS contacts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      firstName VARCHAR(255) NOT NULL,
      lastName VARCHAR(255),
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      weddingDate VARCHAR(50),
      guestCount VARCHAR(50),
      services TEXT,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  try {
    await db.query(createTableSQL);
  } catch (err) {
    console.error('❌ Error creating contacts table:', err);
  }
}

// Initialize table
createContactsTable();

/**
 * POST /api/contacts
 * Save a new contact/inquiry
 */
router.post('/', async (req, res) => {
  const { firstName, lastName, email, phone, weddingDate, guestCount, services, message } = req.body;

  if (!firstName || !email || !message) {
    return res.status(400).json({ error: 'Required fields missing' });
  }

  const insertSQL = `
    INSERT INTO contacts
      (firstName, lastName, email, phone, weddingDate, guestCount, services, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    const [result] = await db.query(insertSQL, [
      firstName,
      lastName || null,
      email,
      phone || null,
      weddingDate || null,
      guestCount || null,
      services ? JSON.stringify(services) : null,
      message
    ]);

    res.status(201).json({ message: 'Message saved successfully', id: result.insertId });
  } catch (err) {
    console.error('❌ Insert error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
