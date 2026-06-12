const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5001;

// ==================== MIDDLEWARE ====================

// CORS configuration - allow frontend dev server
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// JSON body parser with 10MB limit
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving for uploads
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(path.join(uploadsDir, 'avatars'))) {
  fs.mkdirSync(path.join(uploadsDir, 'avatars'), { recursive: true });
}
if (!fs.existsSync(path.join(uploadsDir, 'csv'))) {
  fs.mkdirSync(path.join(uploadsDir, 'csv'), { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// ==================== ROUTES ====================

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MailMaster Pro API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mount route modules
const authRoutes = require('./routes/auth');
const emailRoutes = require('./routes/emails');
const templateRoutes = require('./routes/templates');
const campaignRoutes = require('./routes/campaigns');
const contactRoutes = require('./routes/contacts');
const analyticsRoutes = require('./routes/analytics');
const activityRoutes = require('./routes/activity');

app.use('/api/auth', authRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/activity', activityRoutes);

// ==================== 404 HANDLER ====================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// ==================== ERROR HANDLER ====================

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  // Handle multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large. Maximum size is 10MB.'
    });
  }

  if (err.message && err.message.includes('Only')) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// ==================== SEED & START ====================

console.log('Loading seedData...');
// Auto-seed data if empty
const { seedIfEmpty } = require('./utils/seedData');
console.log('Running seedIfEmpty...');
seedIfEmpty();
console.log('Finished seedIfEmpty...');

// Start server
console.log('Starting app.listen...');
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║           MailMaster Pro API Server              ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  🚀 Server running on http://localhost:${PORT}      ║`);
  console.log('║  📧 API Base URL: /api                           ║');
  console.log('║  💚 Health Check: /api/health                    ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log('');
  console.log('Available API Routes:');
  console.log('  POST   /api/auth/register');
  console.log('  POST   /api/auth/login');
  console.log('  GET    /api/auth/profile');
  console.log('  PUT    /api/auth/profile');
  console.log('  POST   /api/auth/avatar');
  console.log('  GET    /api/emails');
  console.log('  POST   /api/emails');
  console.log('  GET    /api/templates');
  console.log('  POST   /api/templates');
  console.log('  GET    /api/campaigns');
  console.log('  POST   /api/campaigns');
  console.log('  GET    /api/contacts');
  console.log('  POST   /api/contacts');
  console.log('  GET    /api/analytics/overview');
  console.log('  GET    /api/activity');
  console.log('');
});

module.exports = app;
