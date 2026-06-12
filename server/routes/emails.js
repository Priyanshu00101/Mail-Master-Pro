const express = require('express');
const authMiddleware = require('../middleware/auth');
const emailController = require('../controllers/emailController');

const router = express.Router();

// All email routes are protected
router.use(authMiddleware);

// List emails with optional filters
router.get('/', emailController.listEmails);

// Get single email
router.get('/:id', emailController.getEmail);

// Create email (draft or send)
router.post('/', emailController.createEmail);

// Update email
router.put('/:id', emailController.updateEmail);

// Delete email
router.delete('/:id', emailController.deleteEmail);

// Send a draft email
router.post('/:id/send', emailController.sendEmail);

module.exports = router;
