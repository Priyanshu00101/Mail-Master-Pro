const express = require('express');
const authMiddleware = require('../middleware/auth');
const campaignController = require('../controllers/campaignController');

const router = express.Router();

// All campaign routes are protected
router.use(authMiddleware);

// List campaigns with optional status filter
router.get('/', campaignController.listCampaigns);

// Get single campaign
router.get('/:id', campaignController.getCampaign);

// Create campaign
router.post('/', campaignController.createCampaign);

// Update campaign
router.put('/:id', campaignController.updateCampaign);

// Delete campaign
router.delete('/:id', campaignController.deleteCampaign);

// Schedule campaign
router.post('/:id/schedule', campaignController.scheduleCampaign);

// Pause campaign
router.post('/:id/pause', campaignController.pauseCampaign);

// Resume campaign
router.post('/:id/resume', campaignController.resumeCampaign);

// Complete campaign
router.post('/:id/complete', campaignController.completeCampaign);

module.exports = router;
