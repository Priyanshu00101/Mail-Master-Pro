const express = require('express');
const authMiddleware = require('../middleware/auth');
const activityController = require('../controllers/activityController');

const router = express.Router();

// All activity routes are protected
router.use(authMiddleware);

// List activity (sorted desc, limit 50)
router.get('/', activityController.listActivity);

// Clear all user activity
router.delete('/', activityController.clearActivity);

module.exports = router;
