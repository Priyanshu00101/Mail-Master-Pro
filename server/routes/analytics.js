const express = require('express');
const authMiddleware = require('../middleware/auth');
const analyticsController = require('../controllers/analyticsController');

const router = express.Router();

// All analytics routes are protected
router.use(authMiddleware);

// Dashboard overview
router.get('/overview', analyticsController.getOverview);

// Email performance by period
router.get('/email-performance', analyticsController.getEmailPerformance);

// Campaign performance
router.get('/campaign-performance', analyticsController.getCampaignPerformance);

// Daily stats (last 7 days)
router.get('/daily', analyticsController.getDailyStats);

// Weekly stats (last 4 weeks)
router.get('/weekly', analyticsController.getWeeklyStats);

// Monthly stats (last 6 months)
router.get('/monthly', analyticsController.getMonthlyStats);

module.exports = router;
