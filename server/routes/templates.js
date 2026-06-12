const express = require('express');
const authMiddleware = require('../middleware/auth');
const templateController = require('../controllers/templateController');

const router = express.Router();

// All template routes are protected
router.use(authMiddleware);

// List templates with optional filters
router.get('/', templateController.listTemplates);

// Get single template
router.get('/:id', templateController.getTemplate);

// Create template
router.post('/', templateController.createTemplate);

// Update template
router.put('/:id', templateController.updateTemplate);

// Delete template
router.delete('/:id', templateController.deleteTemplate);

// Duplicate template
router.post('/:id/duplicate', templateController.duplicateTemplate);

// Toggle favorite
router.patch('/:id/favorite', templateController.toggleFavorite);

module.exports = router;
