const { createDataService } = require('../services/dataService');

const campaignService = createDataService('campaigns.json');
const activityService = createDataService('activity.json');

/**
 * GET /
 * List user's campaigns with optional status filter
 */
async function listCampaigns(req, res) {
  try {
    const userId = req.user.id;
    const { status, search } = req.query;

    let campaigns = campaignService.findAll(c => c.userId === userId);

    // Filter by status
    if (status) {
      campaigns = campaigns.filter(c => c.status === status);
    }

    // Search in name and subject
    if (search) {
      const searchLower = search.toLowerCase();
      campaigns = campaigns.filter(c =>
        (c.name && c.name.toLowerCase().includes(searchLower)) ||
        (c.subject && c.subject.toLowerCase().includes(searchLower))
      );
    }

    // Sort by createdAt descending
    campaigns.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      success: true,
      data: campaigns,
      count: campaigns.length
    });
  } catch (err) {
    console.error('List campaigns error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /:id
 * Get a single campaign by ID
 */
async function getCampaign(req, res) {
  try {
    const campaign = campaignService.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    if (campaign.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    return res.status(200).json({
      success: true,
      data: campaign
    });
  } catch (err) {
    console.error('Get campaign error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /
 * Create a new campaign
 */
async function createCampaign(req, res) {
  try {
    const { name, subject, body, recipients, contactGroupId, scheduledAt, templateId } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Campaign name is required'
      });
    }

    if (!subject || !subject.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Campaign subject is required'
      });
    }

    const newCampaign = campaignService.create({
      userId: req.user.id,
      name: name.trim(),
      subject: subject.trim(),
      body: body || '',
      status: 'draft',
      recipients: recipients || [],
      contactGroupId: contactGroupId || null,
      scheduledAt: scheduledAt || null,
      completedAt: null,
      stats: { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0 },
      templateId: templateId || null
    });

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'campaign_created',
      description: `Created campaign: "${name}"`,
      metadata: { campaignId: newCampaign.id }
    });

    return res.status(201).json({
      success: true,
      message: 'Campaign created successfully',
      data: newCampaign
    });
  } catch (err) {
    console.error('Create campaign error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * PUT /:id
 * Update an existing campaign
 */
async function updateCampaign(req, res) {
  try {
    const campaign = campaignService.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    if (campaign.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const { name, subject, body, recipients, contactGroupId, scheduledAt, templateId, status } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (subject !== undefined) updates.subject = subject;
    if (body !== undefined) updates.body = body;
    if (recipients !== undefined) updates.recipients = recipients;
    if (contactGroupId !== undefined) updates.contactGroupId = contactGroupId;
    if (scheduledAt !== undefined) updates.scheduledAt = scheduledAt;
    if (templateId !== undefined) updates.templateId = templateId;
    if (status !== undefined) updates.status = status;

    const updatedCampaign = campaignService.update(req.params.id, updates);

    return res.status(200).json({
      success: true,
      message: 'Campaign updated successfully',
      data: updatedCampaign
    });
  } catch (err) {
    console.error('Update campaign error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * DELETE /:id
 * Delete a campaign
 */
async function deleteCampaign(req, res) {
  try {
    const campaign = campaignService.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    if (campaign.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    campaignService.delete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Campaign deleted successfully'
    });
  } catch (err) {
    console.error('Delete campaign error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /:id/schedule
 * Schedule a campaign for sending
 */
async function scheduleCampaign(req, res) {
  try {
    const campaign = campaignService.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    if (campaign.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const { scheduledAt } = req.body;
    if (!scheduledAt) {
      return res.status(400).json({
        success: false,
        message: 'scheduledAt date is required'
      });
    }

    const updatedCampaign = campaignService.update(req.params.id, {
      status: 'scheduled',
      scheduledAt
    });

    const dateObj = new Date(scheduledAt);
    const dateStr = isNaN(dateObj.getTime()) ? scheduledAt : dateObj.toLocaleDateString();

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'campaign_scheduled',
      description: `Scheduled campaign: "${campaign.name}" for ${dateStr}`,
      metadata: { campaignId: campaign.id, scheduledAt }
    });

    return res.status(200).json({
      success: true,
      message: 'Campaign scheduled successfully',
      data: updatedCampaign
    });
  } catch (err) {
    console.error('Schedule campaign error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /:id/pause
 * Pause a running campaign
 */
async function pauseCampaign(req, res) {
  try {
    const campaign = campaignService.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    if (campaign.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const updatedCampaign = campaignService.update(req.params.id, {
      status: 'paused'
    });

    return res.status(200).json({
      success: true,
      message: 'Campaign paused',
      data: updatedCampaign
    });
  } catch (err) {
    console.error('Pause campaign error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /:id/resume
 * Resume a paused campaign
 */
async function resumeCampaign(req, res) {
  try {
    const campaign = campaignService.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    if (campaign.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const updatedCampaign = campaignService.update(req.params.id, {
      status: 'running'
    });

    return res.status(200).json({
      success: true,
      message: 'Campaign resumed',
      data: updatedCampaign
    });
  } catch (err) {
    console.error('Resume campaign error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /:id/complete
 * Mark a campaign as completed with random stats
 */
async function completeCampaign(req, res) {
  try {
    const campaign = campaignService.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    if (campaign.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const recipientCount = campaign.recipients ? campaign.recipients.length : 0;
    const sent = recipientCount;
    const bounced = Math.floor(Math.random() * Math.max(1, Math.floor(recipientCount * 0.1)));
    const delivered = sent - bounced;
    const opened = Math.floor(delivered * (0.4 + Math.random() * 0.4));
    const clicked = Math.floor(opened * (0.2 + Math.random() * 0.3));

    const now = new Date().toISOString();
    const updatedCampaign = campaignService.update(req.params.id, {
      status: 'completed',
      completedAt: now,
      stats: { sent, delivered, opened, clicked, bounced }
    });

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'campaign_completed',
      description: `Campaign completed: "${campaign.name}" - ${sent} emails sent`,
      metadata: { campaignId: campaign.id, stats: updatedCampaign.stats }
    });

    return res.status(200).json({
      success: true,
      message: 'Campaign completed',
      data: updatedCampaign
    });
  } catch (err) {
    console.error('Complete campaign error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

module.exports = {
  listCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  scheduleCampaign,
  pauseCampaign,
  resumeCampaign,
  completeCampaign
};
