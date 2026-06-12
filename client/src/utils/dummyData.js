export const dummyStats = {
  totalSent: 1247,
  drafts: 23,
  scheduled: 8,
  campaigns: 12,
  openRate: 68.5,
  clickRate: 24.3,
  bounceRate: 2.1,
  deliveryRate: 97.9,
};

export const dummyChartData = [
  { name: 'Mon', sent: 45, opened: 32, clicked: 12 },
  { name: 'Tue', sent: 52, opened: 38, clicked: 18 },
  { name: 'Wed', sent: 38, opened: 25, clicked: 10 },
  { name: 'Thu', sent: 65, opened: 48, clicked: 22 },
  { name: 'Fri', sent: 58, opened: 42, clicked: 20 },
  { name: 'Sat', sent: 32, opened: 22, clicked: 8 },
  { name: 'Sun', sent: 28, opened: 18, clicked: 6 },
];

export const dummyCampaignStatusData = [
  { name: 'Completed', value: 5, color: '#10b981' },
  { name: 'Running', value: 3, color: '#6366f1' },
  { name: 'Scheduled', value: 2, color: '#f59e0b' },
  { name: 'Draft', value: 2, color: '#64748b' },
];

export const dummyRecentActivity = [
  { id: '1', type: 'email_sent', description: 'Sent "Welcome Email" to john@example.com', timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: '2', type: 'campaign_launched', description: 'Launched "Summer Sale" campaign', timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: '3', type: 'contact_added', description: 'Added 15 new contacts from CSV import', timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: '4', type: 'template_created', description: 'Created template "Monthly Newsletter"', timestamp: new Date(Date.now() - 14400000).toISOString() },
  { id: '5', type: 'email_drafted', description: 'Saved draft "Product Update Q4"', timestamp: new Date(Date.now() - 28800000).toISOString() },
  { id: '6', type: 'campaign_completed', description: 'Campaign "Black Friday" completed with 89% open rate', timestamp: new Date(Date.now() - 86400000).toISOString() },
];

export const dummyTemplates = [
  { _id: '1', name: 'Welcome Email', category: 'Welcome', subject: 'Welcome to our platform!', body: '<h1>Welcome!</h1><p>We are glad to have you.</p>', usageCount: 45, isFavorite: true, createdAt: new Date(Date.now() - 604800000).toISOString() },
  { _id: '2', name: 'Monthly Newsletter', category: 'Newsletter', subject: 'Your Monthly Update', body: '<h1>Newsletter</h1><p>Here is what happened this month.</p>', usageCount: 32, isFavorite: false, createdAt: new Date(Date.now() - 1209600000).toISOString() },
  { _id: '3', name: 'Summer Sale', category: 'Promotional', subject: 'Summer Sale - Up to 50% Off!', body: '<h1>Summer Sale!</h1><p>Dont miss out on amazing deals.</p>', usageCount: 18, isFavorite: true, createdAt: new Date(Date.now() - 2592000000).toISOString() },
  { _id: '4', name: 'Order Confirmation', category: 'Transactional', subject: 'Your Order #{orderId}', body: '<h1>Order Confirmed</h1><p>Thank you for your purchase.</p>', usageCount: 156, isFavorite: false, createdAt: new Date(Date.now() - 5184000000).toISOString() },
  { _id: '5', name: 'Follow-up Meeting', category: 'Follow-up', subject: 'Following up on our meeting', body: '<h1>Thank you</h1><p>Great meeting you today.</p>', usageCount: 8, isFavorite: false, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { _id: '6', name: 'Product Launch', category: 'Marketing', subject: 'Introducing Our New Product!', body: '<h1>New Product</h1><p>Check out our latest innovation.</p>', usageCount: 27, isFavorite: true, createdAt: new Date(Date.now() - 345600000).toISOString() },
];

export const dummyCampaigns = [
  { _id: '1', name: 'Summer Sale 2024', status: 'completed', subject: 'Summer Sale - Amazing Deals!', recipientCount: 2500, sentCount: 2480, openCount: 1736, clickCount: 620, createdAt: new Date(Date.now() - 604800000).toISOString() },
  { _id: '2', name: 'Product Launch', status: 'running', subject: 'Introducing Something New!', recipientCount: 1800, sentCount: 950, openCount: 665, clickCount: 190, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { _id: '3', name: 'Weekly Newsletter', status: 'scheduled', subject: 'This Week in Tech', recipientCount: 3200, sentCount: 0, openCount: 0, clickCount: 0, scheduledAt: new Date(Date.now() + 86400000).toISOString(), createdAt: new Date(Date.now() - 86400000).toISOString() },
  { _id: '4', name: 'Holiday Special', status: 'draft', subject: 'Holiday Deals Inside!', recipientCount: 0, sentCount: 0, openCount: 0, clickCount: 0, createdAt: new Date(Date.now() - 43200000).toISOString() },
  { _id: '5', name: 'Customer Feedback', status: 'completed', subject: 'We Value Your Feedback', recipientCount: 1500, sentCount: 1490, openCount: 890, clickCount: 445, createdAt: new Date(Date.now() - 1209600000).toISOString() },
];

export const dummyContacts = [
  { _id: '1', name: 'John Doe', email: 'john@example.com', phone: '+1-234-567-8901', company: 'Acme Inc', groups: ['Customers', 'VIP'], isFavorite: true, createdAt: new Date(Date.now() - 2592000000).toISOString() },
  { _id: '2', name: 'Jane Smith', email: 'jane@example.com', phone: '+1-234-567-8902', company: 'TechCorp', groups: ['Leads'], isFavorite: false, createdAt: new Date(Date.now() - 1728000000).toISOString() },
  { _id: '3', name: 'Bob Wilson', email: 'bob@example.com', phone: '+1-234-567-8903', company: 'StartupXYZ', groups: ['Customers'], isFavorite: false, createdAt: new Date(Date.now() - 864000000).toISOString() },
  { _id: '4', name: 'Alice Brown', email: 'alice@example.com', phone: '+1-234-567-8904', company: 'DesignCo', groups: ['Partners', 'VIP'], isFavorite: true, createdAt: new Date(Date.now() - 432000000).toISOString() },
  { _id: '5', name: 'Charlie Davis', email: 'charlie@example.com', phone: '+1-234-567-8905', company: 'MediaPro', groups: ['Customers'], isFavorite: false, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { _id: '6', name: 'Diana Evans', email: 'diana@example.com', phone: '+1-234-567-8906', company: 'CloudNet', groups: ['Leads', 'Newsletter'], isFavorite: false, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { _id: '7', name: 'Frank Garcia', email: 'frank@example.com', phone: '+1-234-567-8907', company: 'DataFlow', groups: ['Customers', 'Newsletter'], isFavorite: true, createdAt: new Date(Date.now() - 604800000).toISOString() },
  { _id: '8', name: 'Grace Harris', email: 'grace@example.com', phone: '+1-234-567-8908', company: 'AILabs', groups: ['Partners'], isFavorite: false, createdAt: new Date(Date.now() - 1296000000).toISOString() },
];

export const dummyMonthlyData = [
  { name: 'Jan', sent: 320, delivered: 312, opened: 218, clicked: 87 },
  { name: 'Feb', sent: 410, delivered: 402, opened: 281, clicked: 112 },
  { name: 'Mar', sent: 380, delivered: 373, opened: 246, clicked: 99 },
  { name: 'Apr', sent: 520, delivered: 510, opened: 357, clicked: 142 },
  { name: 'May', sent: 480, delivered: 472, opened: 330, clicked: 132 },
  { name: 'Jun', sent: 560, delivered: 549, opened: 384, clicked: 154 },
];

export const dummyEmailStatusData = [
  { name: 'Delivered', value: 2480, color: '#10b981' },
  { name: 'Opened', value: 1736, color: '#6366f1' },
  { name: 'Clicked', value: 620, color: '#06b6d4' },
  { name: 'Bounced', value: 52, color: '#f43f5e' },
];
