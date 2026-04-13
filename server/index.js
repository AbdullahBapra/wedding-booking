const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const vendorRoutes = require('./routes/vendors');
const listingRoutes = require('./routes/listings');
const reviewRoutes = require('./routes/reviews');
const inquiryRoutes = require('./routes/inquiries');
const adminRoutes = require('./routes/admin');
const categoryRoutes = require('./routes/categories');
const contactRoutes = require('./routes/contact');

const { initializeDatabase } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3001;

/* ------------------ Global Middleware ------------------ */

// 🛡️ Helmet - secure headers
app.use(
  helmet({
    crossOriginResourcePolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'http://localhost:3001', 'data:', 'blob:'],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
      },
    },
  })
);

// 🌐 CORS - allow frontend
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// 🚫 Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000,
});
app.use(limiter);

// 📦 Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 📂 Serve static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/* ------------------ API Routes ------------------ */

app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/contact', contactRoutes);

/* ------------------ 404 Handler ------------------ */
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

/* ------------------ Global Error Handler ------------------ */
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

/* ------------------ Start Server ------------------ */
(async () => {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to initialize database:', err);
    console.log('⚠️ Please check MySQL server, credentials, and database.');
    process.exit(1); // exit if DB fails
  }
})();
