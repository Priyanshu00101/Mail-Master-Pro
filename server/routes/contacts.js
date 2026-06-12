const express = require('express');
const multer = require('multer');
const path = require('path');
const authMiddleware = require('../middleware/auth');
const contactController = require('../controllers/contactController');

const router = express.Router();

// Configure multer for CSV uploads
const csvStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'csv');
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `import-${uniqueSuffix}.csv`);
  }
});

const csvUpload = multer({
  storage: csvStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.csv') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// All contact routes are protected
router.use(authMiddleware);

// Static routes MUST come before parameterized routes
// Get distinct group names
router.get('/groups', contactController.getGroups);

// Export contacts as CSV
router.get('/export', contactController.exportContacts);

// Import contacts from CSV
router.post('/import', csvUpload.single('file'), contactController.importContacts);

// List contacts with optional filters
router.get('/', contactController.listContacts);

// Get single contact
router.get('/:id', contactController.getContact);

// Create contact
router.post('/', contactController.createContact);

// Update contact
router.put('/:id', contactController.updateContact);

// Delete contact
router.delete('/:id', contactController.deleteContact);

// Toggle favorite
router.patch('/:id/favorite', contactController.toggleFavorite);

module.exports = router;
