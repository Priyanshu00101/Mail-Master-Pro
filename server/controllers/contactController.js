const { createDataService } = require('../services/dataService');
const fs = require('fs');
const path = require('path');

const contactService = createDataService('contacts.json');
const activityService = createDataService('activity.json');

/**
 * GET /
 * List user's contacts with optional group, tag, and search filters
 */
async function listContacts(req, res) {
  try {
    const userId = req.user.id;
    const { group, search, tag, favorite } = req.query;

    let contacts = contactService.findAll(c => c.userId === userId);

    // Filter by group
    if (group) {
      contacts = contacts.filter(c => c.groups && c.groups.includes(group));
    }

    // Filter by tag
    if (tag) {
      contacts = contacts.filter(c => c.tags && c.tags.includes(tag));
    }

    // Filter by favorite
    if (favorite === 'true') {
      contacts = contacts.filter(c => c.favorite === true);
    }

    // Search in name, email, company
    if (search) {
      const searchLower = search.toLowerCase();
      contacts = contacts.filter(c =>
        (c.name && c.name.toLowerCase().includes(searchLower)) ||
        (c.email && c.email.toLowerCase().includes(searchLower)) ||
        (c.company && c.company.toLowerCase().includes(searchLower)) ||
        (c.phone && c.phone.includes(search))
      );
    }

    // Sort by name ascending
    contacts.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    return res.status(200).json({
      success: true,
      data: contacts,
      count: contacts.length
    });
  } catch (err) {
    console.error('List contacts error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /groups
 * Return distinct group names from all of the user's contacts
 */
async function getGroups(req, res) {
  try {
    const userId = req.user.id;
    const contacts = contactService.findAll(c => c.userId === userId);

    const groupSet = new Set();
    contacts.forEach(c => {
      if (c.groups && Array.isArray(c.groups)) {
        c.groups.forEach(g => groupSet.add(g));
      }
    });

    const groups = Array.from(groupSet).sort();

    return res.status(200).json({
      success: true,
      data: groups
    });
  } catch (err) {
    console.error('Get groups error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /export
 * Export user's contacts as CSV download
 */
async function exportContacts(req, res) {
  try {
    const userId = req.user.id;
    const contacts = contactService.findAll(c => c.userId === userId);

    // Build CSV manually to avoid dependency issues with json2csv variations
    const headers = ['name', 'email', 'phone', 'company', 'groups', 'tags', 'notes'];
    const csvRows = [headers.join(',')];

    contacts.forEach(contact => {
      const row = headers.map(header => {
        let value = contact[header];
        if (Array.isArray(value)) {
          value = value.join('; ');
        }
        if (value === null || value === undefined) {
          value = '';
        }
        // Escape commas and quotes in CSV
        value = String(value);
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          value = `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      });
      csvRows.push(row.join(','));
    });

    const csvContent = csvRows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=contacts.csv');
    return res.status(200).send(csvContent);
  } catch (err) {
    console.error('Export contacts error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * GET /:id
 * Get a single contact by ID
 */
async function getContact(req, res) {
  try {
    const contact = contactService.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    if (contact.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    return res.status(200).json({
      success: true,
      data: contact
    });
  } catch (err) {
    console.error('Get contact error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /
 * Create a new contact
 */
async function createContact(req, res) {
  try {
    const { name, email, phone, company, groups, tags, notes } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Contact name is required'
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Contact email is required'
      });
    }

    const newContact = contactService.create({
      userId: req.user.id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || '',
      company: company || '',
      groups: groups || [],
      tags: tags || [],
      notes: notes || '',
      favorite: false
    });

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'contact_added',
      description: `Added contact: ${name}${company ? ` (${company})` : ''}`,
      metadata: { contactId: newContact.id }
    });

    return res.status(201).json({
      success: true,
      message: 'Contact created successfully',
      data: newContact
    });
  } catch (err) {
    console.error('Create contact error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /import
 * Import contacts from a CSV file
 * Expected CSV columns: name,email,phone,company,group
 */
async function importContacts(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No CSV file uploaded'
      });
    }

    const csvParser = require('csv-parser');
    const results = [];

    // Read and parse the CSV file
    await new Promise((resolve, reject) => {
      const stream = fs.createReadStream(req.file.path)
        .pipe(csvParser())
        .on('data', (row) => {
          results.push(row);
        })
        .on('end', () => {
          resolve();
        })
        .on('error', (err) => {
          reject(err);
        });
    });

    const importedContacts = [];

    results.forEach(row => {
      const name = row.name || row.Name || '';
      const email = row.email || row.Email || '';

      if (name.trim() && email.trim()) {
        const groupField = row.group || row.Group || row.groups || row.Groups || '';
        const groups = groupField ? groupField.split(';').map(g => g.trim()).filter(Boolean) : [];

        const contact = contactService.create({
          userId: req.user.id,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: row.phone || row.Phone || '',
          company: row.company || row.Company || '',
          groups,
          tags: [],
          notes: '',
          favorite: false
        });
        importedContacts.push(contact);
      }
    });

    // Clean up uploaded file
    try {
      fs.unlinkSync(req.file.path);
    } catch (e) {
      // Ignore cleanup errors
    }

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'contact_imported',
      description: `Imported ${importedContacts.length} contacts from CSV file`,
      metadata: { count: importedContacts.length, filename: req.file.originalname }
    });

    return res.status(201).json({
      success: true,
      message: `Successfully imported ${importedContacts.length} contacts`,
      data: importedContacts,
      count: importedContacts.length
    });
  } catch (err) {
    console.error('Import contacts error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during import'
    });
  }
}

/**
 * PUT /:id
 * Update an existing contact
 */
async function updateContact(req, res) {
  try {
    const contact = contactService.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    if (contact.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const { name, email, phone, company, groups, tags, notes, favorite } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (company !== undefined) updates.company = company;
    if (groups !== undefined) updates.groups = groups;
    if (tags !== undefined) updates.tags = tags;
    if (notes !== undefined) updates.notes = notes;
    if (favorite !== undefined) updates.favorite = favorite;

    const updatedContact = contactService.update(req.params.id, updates);

    return res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      data: updatedContact
    });
  } catch (err) {
    console.error('Update contact error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * DELETE /:id
 * Delete a contact
 */
async function deleteContact(req, res) {
  try {
    const contact = contactService.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    if (contact.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    contactService.delete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (err) {
    console.error('Delete contact error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * PATCH /:id/favorite
 * Toggle contact favorite status
 */
async function toggleFavorite(req, res) {
  try {
    const contact = contactService.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    if (contact.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const updatedContact = contactService.update(req.params.id, {
      favorite: !contact.favorite
    });

    return res.status(200).json({
      success: true,
      message: `Contact ${updatedContact.favorite ? 'added to' : 'removed from'} favorites`,
      data: updatedContact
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
  listContacts,
  getGroups,
  exportContacts,
  getContact,
  createContact,
  importContacts,
  updateContact,
  deleteContact,
  toggleFavorite
};
