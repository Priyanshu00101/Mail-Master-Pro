const { createDataService } = require('../services/dataService');

const emailService = createDataService('emails.json');
const activityService = createDataService('activity.json');

/**
 * GET /
 * List user's emails with optional status and search filters
 */
async function listEmails(req, res) {
  try {
    const userId = req.user.id;
    const { status, search, favorite } = req.query;

    let emails = emailService.findAll(e => e.userId === userId);

    // Filter by status
    if (status) {
      emails = emails.filter(e => e.status === status);
    }

    // Filter by favorite
    if (favorite === 'true') {
      emails = emails.filter(e => e.favorite === true);
    }

    // Search in subject and body
    if (search) {
      const searchLower = search.toLowerCase();
      emails = emails.filter(e =>
        (e.subject && e.subject.toLowerCase().includes(searchLower)) ||
        (e.body && e.body.toLowerCase().includes(searchLower)) ||
        (e.to && e.to.some(addr => addr.toLowerCase().includes(searchLower)))
      );
    }

    // Sort by createdAt descending
    emails.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      success: true,
      data: emails,
      count: emails.length
    });
  } catch (err) {
    console.error('List emails error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /:id
 * Get a single email by ID
 */
async function getEmail(req, res) {
  try {
    const email = emailService.findById(req.params.id);

    if (!email) {
      return res.status(404).json({
        success: false,
        message: 'Email not found'
      });
    }

    if (email.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    return res.status(200).json({
      success: true,
      data: email
    });
  } catch (err) {
    console.error('Get email error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /
 * Create a new email (draft or send immediately)
 */
async function createEmail(req, res) {
  try {
    const {
      to, cc, bcc, subject, body,
      status, scheduledAt, attachments,
      templateId, campaignId
    } = req.body;

    if (!to || !Array.isArray(to) || to.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one recipient (to) is required'
      });
    }

    if (!subject || !subject.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Subject is required'
      });
    }

    const emailStatus = status || 'draft';
    const now = new Date().toISOString();

    const newEmail = emailService.create({
      userId: req.user.id,
      to: to || [],
      cc: cc || [],
      bcc: bcc || [],
      subject: subject.trim(),
      body: body || '',
      status: emailStatus,
      scheduledAt: scheduledAt || null,
      sentAt: emailStatus === 'sent' ? now : null,
      attachments: attachments || [],
      templateId: templateId || null,
      campaignId: campaignId || null,
      favorite: false
    });

    // Log activity
    if (emailStatus === 'sent') {
      activityService.create({
        userId: req.user.id,
        type: 'email_sent',
        description: `Sent email: "${subject}" to ${to.join(', ')}`,
        metadata: { emailId: newEmail.id, recipients: to }
      });
    } else {
      activityService.create({
        userId: req.user.id,
        type: 'email_draft',
        description: `Saved draft: "${subject}"`,
        metadata: { emailId: newEmail.id }
      });
    }

    return res.status(201).json({
      success: true,
      message: emailStatus === 'sent' ? 'Email sent successfully' : 'Email draft saved',
      data: newEmail
    });
  } catch (err) {
    console.error('Create email error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * PUT /:id
 * Update an existing email
 */
async function updateEmail(req, res) {
  try {
    const email = emailService.findById(req.params.id);

    if (!email) {
      return res.status(404).json({
        success: false,
        message: 'Email not found'
      });
    }

    if (email.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const { to, cc, bcc, subject, body, status, scheduledAt, attachments, templateId, campaignId, favorite } = req.body;
    const updates = {};

    if (to !== undefined) updates.to = to;
    if (cc !== undefined) updates.cc = cc;
    if (bcc !== undefined) updates.bcc = bcc;
    if (subject !== undefined) updates.subject = subject;
    if (body !== undefined) updates.body = body;
    if (status !== undefined) updates.status = status;
    if (scheduledAt !== undefined) updates.scheduledAt = scheduledAt;
    if (attachments !== undefined) updates.attachments = attachments;
    if (templateId !== undefined) updates.templateId = templateId;
    if (campaignId !== undefined) updates.campaignId = campaignId;
    if (favorite !== undefined) updates.favorite = favorite;

    const updatedEmail = emailService.update(req.params.id, updates);

    return res.status(200).json({
      success: true,
      message: 'Email updated successfully',
      data: updatedEmail
    });
  } catch (err) {
    console.error('Update email error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * DELETE /:id
 * Delete an email
 */
async function deleteEmail(req, res) {
  try {
    const email = emailService.findById(req.params.id);

    if (!email) {
      return res.status(404).json({
        success: false,
        message: 'Email not found'
      });
    }

    if (email.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    emailService.delete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Email deleted successfully'
    });
  } catch (err) {
    console.error('Delete email error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /:id/send
 * Send a draft email
 */
async function sendEmail(req, res) {
  try {
    const email = emailService.findById(req.params.id);

    if (!email) {
      return res.status(404).json({
        success: false,
        message: 'Email not found'
      });
    }

    if (email.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (email.status === 'sent') {
      return res.status(400).json({
        success: false,
        message: 'Email has already been sent'
      });
    }

    const now = new Date().toISOString();
    const updatedEmail = emailService.update(req.params.id, {
      status: 'sent',
      sentAt: now
    });

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'email_sent',
      description: `Sent email: "${email.subject}" to ${email.to.join(', ')}`,
      metadata: { emailId: email.id, recipients: email.to }
    });

    return res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      data: updatedEmail
    });
  } catch (err) {
    console.error('Send email error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

module.exports = { listEmails, getEmail, createEmail, updateEmail, deleteEmail, sendEmail };
