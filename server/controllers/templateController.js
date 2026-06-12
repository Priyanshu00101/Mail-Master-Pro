const { createDataService } = require('../services/dataService');

const templateService = createDataService('templates.json');
const activityService = createDataService('activity.json');

/**
 * GET /
 * List user's templates with optional category and search filters
 */
async function listTemplates(req, res) {
  try {
    const userId = req.user.id;
    const { category, search, favorite } = req.query;

    let templates = templateService.findAll(t => t.userId === userId);

    // Filter by category
    if (category) {
      templates = templates.filter(t => t.category === category);
    }

    // Filter by favorite
    if (favorite === 'true') {
      templates = templates.filter(t => t.favorite === true);
    }

    // Search in name, subject, and body
    if (search) {
      const searchLower = search.toLowerCase();
      templates = templates.filter(t =>
        (t.name && t.name.toLowerCase().includes(searchLower)) ||
        (t.subject && t.subject.toLowerCase().includes(searchLower)) ||
        (t.body && t.body.toLowerCase().includes(searchLower))
      );
    }

    // Sort by createdAt descending
    templates.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      success: true,
      data: templates,
      count: templates.length
    });
  } catch (err) {
    console.error('List templates error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /:id
 * Get a single template by ID
 */
async function getTemplate(req, res) {
  try {
    const template = templateService.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    if (template.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    return res.status(200).json({
      success: true,
      data: template
    });
  } catch (err) {
    console.error('Get template error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /
 * Create a new template
 */
async function createTemplate(req, res) {
  try {
    const { name, subject, body, category } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Template name is required'
      });
    }

    if (!subject || !subject.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Template subject is required'
      });
    }

    const newTemplate = templateService.create({
      userId: req.user.id,
      name: name.trim(),
      subject: subject.trim(),
      body: body || '',
      category: category || 'custom',
      favorite: false,
      usageCount: 0
    });

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'template_created',
      description: `Created template: "${name}"`,
      metadata: { templateId: newTemplate.id, category }
    });

    return res.status(201).json({
      success: true,
      message: 'Template created successfully',
      data: newTemplate
    });
  } catch (err) {
    console.error('Create template error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * PUT /:id
 * Update an existing template
 */
async function updateTemplate(req, res) {
  try {
    const template = templateService.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    if (template.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const { name, subject, body, category, favorite, usageCount } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (subject !== undefined) updates.subject = subject;
    if (body !== undefined) updates.body = body;
    if (category !== undefined) updates.category = category;
    if (favorite !== undefined) updates.favorite = favorite;
    if (usageCount !== undefined) updates.usageCount = usageCount;

    const updatedTemplate = templateService.update(req.params.id, updates);

    return res.status(200).json({
      success: true,
      message: 'Template updated successfully',
      data: updatedTemplate
    });
  } catch (err) {
    console.error('Update template error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * DELETE /:id
 * Delete a template
 */
async function deleteTemplate(req, res) {
  try {
    const template = templateService.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    if (template.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    templateService.delete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Template deleted successfully'
    });
  } catch (err) {
    console.error('Delete template error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /:id/duplicate
 * Duplicate a template with "Copy of" prefix
 */
async function duplicateTemplate(req, res) {
  try {
    const template = templateService.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    if (template.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const duplicated = templateService.create({
      userId: req.user.id,
      name: `Copy of ${template.name}`,
      subject: template.subject,
      body: template.body,
      category: template.category,
      favorite: false,
      usageCount: 0
    });

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'template_duplicated',
      description: `Duplicated template: "${template.name}"`,
      metadata: { originalId: template.id, duplicateId: duplicated.id }
    });

    return res.status(201).json({
      success: true,
      message: 'Template duplicated successfully',
      data: duplicated
    });
  } catch (err) {
    console.error('Duplicate template error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * PATCH /:id/favorite
 * Toggle template favorite status
 */
async function toggleFavorite(req, res) {
  try {
    const template = templateService.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    if (template.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const updatedTemplate = templateService.update(req.params.id, {
      favorite: !template.favorite
    });

    return res.status(200).json({
      success: true,
      message: `Template ${updatedTemplate.favorite ? 'added to' : 'removed from'} favorites`,
      data: updatedTemplate
    });
  } catch (err) {
    console.error('Toggle favorite error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

module.exports = {
  listTemplates,
  getTemplate,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  duplicateTemplate,
  toggleFavorite
};
