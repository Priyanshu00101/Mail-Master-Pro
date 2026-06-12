export const EMAIL_STATUSES = {
  DRAFT: 'draft',
  SENT: 'sent',
  SCHEDULED: 'scheduled',
  FAILED: 'failed',
  DELIVERED: 'delivered',
  OPENED: 'opened',
  CLICKED: 'clicked',
  BOUNCED: 'bounced',
};

export const CAMPAIGN_STATUSES = {
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  RUNNING: 'running',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const TEMPLATE_CATEGORIES = [
  'All',
  'Marketing',
  'Newsletter',
  'Transactional',
  'Welcome',
  'Follow-up',
  'Promotional',
  'Notification',
  'Other',
];

export const ACTIVITY_TYPES = {
  EMAIL_SENT: 'email_sent',
  EMAIL_DRAFTED: 'email_drafted',
  CAMPAIGN_CREATED: 'campaign_created',
  CAMPAIGN_LAUNCHED: 'campaign_launched',
  CAMPAIGN_COMPLETED: 'campaign_completed',
  TEMPLATE_CREATED: 'template_created',
  CONTACT_ADDED: 'contact_added',
  CONTACT_IMPORTED: 'contact_imported',
  PROFILE_UPDATED: 'profile_updated',
  SETTINGS_CHANGED: 'settings_changed',
};

export const KEYBOARD_SHORTCUTS = [
  { label: 'Global Search', keys: ['⌘', 'K'], key: 'k', ctrlKey: true },
  { label: 'New Email', keys: ['⌘', 'N'], key: 'n', ctrlKey: true },
  { label: 'Save Draft', keys: ['⌘', 'S'], key: 's', ctrlKey: true },
  { label: 'Send Email', keys: ['⌘', 'Enter'], key: 'Enter', ctrlKey: true },
  { label: 'Toggle Theme', keys: ['⌘', 'D'], key: 'd', ctrlKey: true },
  { label: 'Close Modal', keys: ['Esc'], key: 'Escape' },
];
