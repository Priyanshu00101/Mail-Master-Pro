const analyticsService = require('../services/analyticsService');

/**
 * GET /overview
 * Get dashboard overview statistics
 */
async function getOverview(req, res) {
  try {
    const overview = analyticsService.getOverview(req.user.id);
    return res.status(200).json({
      success: true,
      data: overview
    });
  } catch (err) {
    console.error('Get overview error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /email-performance
 * Get email performance data by period (daily, weekly, monthly)
 */
async function getEmailPerformance(req, res) {
  try {
    const { period } = req.query;
    const data = analyticsService.getEmailPerformance(req.user.id, period || 'daily');
    return res.status(200).json({
      success: true,
      data
    });
  } catch (err) {
    console.error('Get email performance error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /campaign-performance
 * Get campaign performance data
 */
async function getCampaignPerformance(req, res) {
  try {
    const data = analyticsService.getCampaignPerformance(req.user.id);
    return res.status(200).json({
      success: true,
      data
    });
  } catch (err) {
    console.error('Get campaign performance error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /daily
 * Get daily stats for the last 7 days
 */
async function getDailyStats(req, res) {
  try {
    const data = analyticsService.getDailyStats(req.user.id);
    return res.status(200).json({
      success: true,
      data
    });
  } catch (err) {
    console.error('Get daily stats error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /weekly
 * Get weekly stats for the last 4 weeks
 */
async function getWeeklyStats(req, res) {
  try {
    const data = analyticsService.getWeeklyStats(req.user.id);
    return res.status(200).json({
      success: true,
      data
    });
  } catch (err) {
    console.error('Get weekly stats error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /monthly
 * Get monthly stats for the last 6 months
 */
async function getMonthlyStats(req, res) {
  try {
    const data = analyticsService.getMonthlyStats(req.user.id);
    return res.status(200).json({
      success: true,
      data
    });
  } catch (err) {
    console.error('Get monthly stats error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

module.exports = {
  getOverview,
  getEmailPerformance,
  getCampaignPerformance,
  getDailyStats,
  getWeeklyStats,
  getMonthlyStats
};
