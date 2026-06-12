const { createDataService } = require('../services/dataService');

const activityService = createDataService('activity.json');

/**
 * GET /
 * List user's activity, sorted by createdAt descending, limited to 50
 */
async function listActivity(req, res) {
  try {
    const userId = req.user.id;
    const { type, limit } = req.query;

    let activities = activityService.findAll(a => a.userId === userId);

    // Filter by type
    if (type) {
      activities = activities.filter(a => a.type === type);
    }

    // Sort by createdAt descending
    activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Apply limit (default 50)
    const maxResults = parseInt(limit) || 50;
    activities = activities.slice(0, maxResults);

    return res.status(200).json({
      success: true,
      data: activities,
      count: activities.length
    });
  } catch (err) {
    console.error('List activity error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * DELETE /
 * Clear all of the user's activity logs
 */
async function clearActivity(req, res) {
  try {
    const userId = req.user.id;
    const deleted = activityService.deleteMany(a => a.userId === userId);

    return res.status(200).json({
      success: true,
      message: `Cleared ${deleted} activity log entries`
    });
  } catch (err) {
    console.error('Clear activity error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

module.exports = { listActivity, clearActivity };
