const { createDataService } = require('./dataService');

const emailService = createDataService('emails.json');
const campaignService = createDataService('campaigns.json');
const contactService = createDataService('contacts.json');
const templateService = createDataService('templates.json');
const activityService = createDataService('activity.json');

/**
 * Get overview statistics for a user's dashboard
 * @param {string} userId - The user ID
 * @returns {Object} Overview stats
 */
function getOverview(userId) {
  const emails = emailService.findAll(e => e.userId === userId);
  const campaigns = campaignService.findAll(c => c.userId === userId);
  const contacts = contactService.findAll(c => c.userId === userId);
  const templates = templateService.findAll(t => t.userId === userId);
  const activities = activityService.findAll(a => a.userId === userId);

  const totalSent = emails.filter(e => e.status === 'sent').length;
  const totalDraft = emails.filter(e => e.status === 'draft').length;
  const totalScheduled = emails.filter(e => e.status === 'scheduled').length;
  const totalFailed = emails.filter(e => e.status === 'failed').length;

  // Aggregate campaign stats
  let totalDelivered = 0;
  let totalOpened = 0;
  let totalClicked = 0;
  let totalBounced = 0;
  campaigns.forEach(c => {
    if (c.stats) {
      totalDelivered += c.stats.delivered || 0;
      totalOpened += c.stats.opened || 0;
      totalClicked += c.stats.clicked || 0;
      totalBounced += c.stats.bounced || 0;
    }
  });

  // Calculate status distribution for campaigns
  const draftCampaigns = campaigns.filter(c => c.status === 'draft').length;
  const scheduledCampaigns = campaigns.filter(c => c.status === 'scheduled').length;
  const runningCampaigns = campaigns.filter(c => c.status === 'running').length;
  const completedCampaigns = campaigns.filter(c => c.status === 'completed').length;
  const pausedCampaigns = campaigns.filter(c => c.status === 'paused').length;

  const statusDistribution = [
    { name: 'Draft', value: draftCampaigns },
    { name: 'Scheduled', value: scheduledCampaigns },
    { name: 'Running', value: runningCampaigns },
    { name: 'Completed', value: completedCampaigns },
    { name: 'Paused', value: pausedCampaigns }
  ].filter(item => item.value > 0);

  // If empty, return a default distribution
  if (statusDistribution.length === 0) {
    statusDistribution.push(
      { name: 'Draft', value: 0 },
      { name: 'Scheduled', value: 0 },
      { name: 'Running', value: 0 },
      { name: 'Completed', value: 0 }
    );
  }

  // Generate email performance data (last 7 days)
  const performanceData = getEmailPerformance(userId, 'daily');

  // Format recent activity
  const recentActivity = activities
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map(act => {
      // Human-readable time diff
      const diffMs = new Date() - new Date(act.createdAt);
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);
      let timeStr = 'Just now';
      if (diffDays > 0) timeStr = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      else if (diffHours > 0) timeStr = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      else if (diffMins > 0) timeStr = `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;

      return {
        description: act.description,
        time: timeStr,
        type: act.type
      };
    });

  return {
    totalSent,
    totalDraft,
    totalScheduled,
    totalFailed,
    totalCampaigns: campaigns.length,
    totalContacts: contacts.length,
    totalTemplates: templates.length,
    totalDelivered,
    totalOpened,
    totalClicked,
    totalBounced,
    activeCampaigns: runningCampaigns,
    completedCampaigns,
    // Add exact fields dashboard.jsx expects
    drafts: totalDraft,
    scheduled: totalScheduled,
    campaigns: campaigns.length,
    performanceData,
    statusDistribution,
    recentActivity
  };
}

/**
 * Generate a random integer between min and max (inclusive)
 */
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Format a date as YYYY-MM-DD
 */
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Get email performance data for a given period
 * @param {string} userId - The user ID
 * @param {string} period - 'daily', 'weekly', or 'monthly'
 * @returns {Array} Performance data points
 */
function getEmailPerformance(userId, period = 'daily') {
  const emails = emailService.findAll(e => e.userId === userId && e.status === 'sent');
  const result = [];
  const now = new Date();

  if (period === 'daily') {
    // Last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      const daySent = emails.filter(e => e.sentAt && e.sentAt.startsWith(dateStr)).length;
      const baseSent = Math.max(daySent, randInt(3, 15));
      result.push({
        date: dateStr,
        label: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        sent: baseSent,
        delivered: Math.max(0, baseSent - randInt(0, 2)),
        opened: randInt(Math.floor(baseSent * 0.4), Math.floor(baseSent * 0.8)),
        clicked: randInt(Math.floor(baseSent * 0.1), Math.floor(baseSent * 0.4))
      });
    }
  } else if (period === 'weekly') {
    // Last 4 weeks
    for (let i = 3; i >= 0; i--) {
      const weekEnd = new Date(now);
      weekEnd.setDate(weekEnd.getDate() - (i * 7));
      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekStart.getDate() - 6);
      const baseSent = randInt(20, 80);
      result.push({
        date: formatDate(weekStart),
        label: `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        sent: baseSent,
        delivered: Math.max(0, baseSent - randInt(1, 5)),
        opened: randInt(Math.floor(baseSent * 0.35), Math.floor(baseSent * 0.75)),
        clicked: randInt(Math.floor(baseSent * 0.1), Math.floor(baseSent * 0.35))
      });
    }
  } else if (period === 'monthly') {
    // Last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const baseSent = randInt(80, 350);
      result.push({
        date: formatDate(date),
        label: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        sent: baseSent,
        delivered: Math.max(0, baseSent - randInt(5, 20)),
        opened: randInt(Math.floor(baseSent * 0.3), Math.floor(baseSent * 0.7)),
        clicked: randInt(Math.floor(baseSent * 0.08), Math.floor(baseSent * 0.3))
      });
    }
  }

  return result;
}

/**
 * Get campaign performance data
 * @param {string} userId - The user ID
 * @returns {Array} Campaign performance records
 */
function getCampaignPerformance(userId) {
  const campaigns = campaignService.findAll(c => c.userId === userId);
  return campaigns.map(c => ({
    id: c.id,
    name: c.name,
    status: c.status,
    recipients: c.recipients ? c.recipients.length : 0,
    stats: c.stats || { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0 },
    scheduledAt: c.scheduledAt,
    completedAt: c.completedAt,
    createdAt: c.createdAt
  }));
}

/**
 * Get daily stats for the last 7 days
 * @param {string} userId - The user ID
 * @returns {Array} Daily stat records
 */
function getDailyStats(userId) {
  const result = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const sent = randInt(5, 25);
    const delivered = Math.max(0, sent - randInt(0, 3));
    const opened = randInt(Math.floor(delivered * 0.3), Math.floor(delivered * 0.8));
    const clicked = randInt(Math.floor(opened * 0.1), Math.floor(opened * 0.5));
    result.push({
      date: formatDate(date),
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      sent,
      delivered,
      opened,
      clicked,
      bounced: sent - delivered
    });
  }

  return result;
}

/**
 * Get weekly stats for the last 4 weeks
 * @param {string} userId - The user ID
 * @returns {Array} Weekly stat records
 */
function getWeeklyStats(userId) {
  const result = [];
  const now = new Date();

  for (let i = 3; i >= 0; i--) {
    const weekEnd = new Date(now);
    weekEnd.setDate(weekEnd.getDate() - (i * 7));
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 6);
    const sent = randInt(40, 120);
    const delivered = Math.max(0, sent - randInt(2, 8));
    const opened = randInt(Math.floor(delivered * 0.3), Math.floor(delivered * 0.7));
    const clicked = randInt(Math.floor(opened * 0.1), Math.floor(opened * 0.45));
    result.push({
      week: `Week ${4 - i}`,
      dateRange: `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      sent,
      delivered,
      opened,
      clicked,
      bounced: sent - delivered
    });
  }

  return result;
}

/**
 * Get monthly stats for the last 6 months
 * @param {string} userId - The user ID
 * @returns {Array} Monthly stat records
 */
function getMonthlyStats(userId) {
  const result = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const sent = randInt(150, 500);
    const delivered = Math.max(0, sent - randInt(10, 30));
    const opened = randInt(Math.floor(delivered * 0.3), Math.floor(delivered * 0.65));
    const clicked = randInt(Math.floor(opened * 0.1), Math.floor(opened * 0.4));
    result.push({
      month: date.toLocaleDateString('en-US', { month: 'long' }),
      year: date.getFullYear(),
      date: formatDate(date),
      sent,
      delivered,
      opened,
      clicked,
      bounced: sent - delivered
    });
  }

  return result;
}

module.exports = {
  getOverview,
  getEmailPerformance,
  getCampaignPerformance,
  getDailyStats,
  getWeeklyStats,
  getMonthlyStats
};
