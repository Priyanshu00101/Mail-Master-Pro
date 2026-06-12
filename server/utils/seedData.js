const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '..', 'data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeJSON(filename, data) {
  ensureDataDir();
  fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2), 'utf-8');
}

function readJSON(filename) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (e) {
    return [];
  }
}

/**
 * Generate a random date within the last N days
 */
function randomDate(daysBack) {
  const now = new Date();
  const past = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);
  return new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()));
}

/**
 * Pick a random item from an array
 */
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generate all seed data and write to JSON files
 */
function generateSeedData() {
  console.log('🌱 Generating seed data...');

  // ===================== USERS =====================
  const now = new Date().toISOString();
  const adminId = uuidv4();
  const userId = uuidv4();

  const users = [
    {
      id: adminId,
      name: 'Admin User',
      email: 'admin@mailmaster.com',
      password: bcrypt.hashSync('admin123', 10),
      avatar: null,
      role: 'admin',
      preferences: { theme: 'dark', notifications: true, autoSave: true },
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now
    },
    {
      id: userId,
      name: 'Demo User',
      email: 'user@demo.com',
      password: bcrypt.hashSync('demo123', 10),
      avatar: null,
      role: 'admin',
      preferences: { theme: 'light', notifications: true, autoSave: false },
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now
    }
  ];
  writeJSON('users.json', users);
  console.log(`  ✅ Created ${users.length} users`);

  // ===================== EMAILS =====================
  const emailSubjects = [
    'Q3 Marketing Strategy Review',
    'Welcome to MailMaster Pro!',
    'Monthly Newsletter - June 2026',
    'Partnership Opportunity with TechVentures',
    'Product Launch Announcement - CloudSync 3.0',
    'Team Meeting Notes - Sprint Planning',
    'Invoice #INV-2026-0847 Attached',
    'Customer Feedback Summary Report',
    'Upcoming Webinar: Email Marketing Best Practices',
    'Holiday Season Promotion Campaign',
    'Security Update: Two-Factor Authentication',
    'Annual Performance Review Schedule',
    'New Feature Release: Campaign Analytics Dashboard',
    'Re: Collaboration Proposal from Nexus Corp',
    'Weekly Digest: Top Performing Campaigns'
  ];

  const emailRecipients = [
    ['sarah.johnson@techcorp.com'],
    ['mike.chen@innovatelab.io'],
    ['lisa.patel@globalreach.com', 'team@globalreach.com'],
    ['david.wilson@nexuscorp.net'],
    ['emma.garcia@brightpath.org'],
    ['james.brown@digitaledge.co'],
    ['olivia.taylor@startupzone.com'],
    ['robert.martinez@cloudsync.io'],
    ['amy.thompson@marketpro.com', 'sales@marketpro.com'],
    ['chris.anderson@webflow.dev'],
    ['jennifer.lee@datastream.ai'],
    ['mark.davis@codeforge.io'],
    ['rachel.white@mediaworks.com'],
    ['alex.nguyen@futuretech.net'],
    ['sophia.clark@designhub.co']
  ];

  const statuses = ['sent', 'sent', 'sent', 'sent', 'sent', 'sent', 'sent', 'draft', 'draft', 'draft', 'scheduled', 'scheduled', 'sent', 'draft', 'sent'];

  const emails = emailSubjects.map((subject, i) => {
    const status = statuses[i];
    const created = randomDate(30);
    const sentDate = status === 'sent' ? new Date(created.getTime() + Math.random() * 3600000) : null;
    const scheduledDate = status === 'scheduled' ? new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000) : null;

    return {
      id: uuidv4(),
      userId: i % 3 === 0 ? userId : adminId,
      to: emailRecipients[i],
      cc: i % 5 === 0 ? ['cc@example.com'] : [],
      bcc: [],
      subject,
      body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #2563eb;">${subject}</h2>
  <p>Dear ${emailRecipients[i][0].split('@')[0].replace('.', ' ')},</p>
  <p>Thank you for your continued partnership. We're excited to share some important updates with you regarding our latest initiatives and upcoming milestones.</p>
  <p>Please find the detailed information below and don't hesitate to reach out if you have any questions or need further clarification.</p>
  <p>Best regards,<br/>The MailMaster Pro Team</p>
</div>`,
      status,
      scheduledAt: scheduledDate ? scheduledDate.toISOString() : null,
      sentAt: sentDate ? sentDate.toISOString() : null,
      attachments: i % 4 === 0 ? [{ name: 'report.pdf', size: 245000 }] : [],
      templateId: null,
      campaignId: null,
      favorite: i % 5 === 0,
      createdAt: created.toISOString(),
      updatedAt: created.toISOString()
    };
  });
  writeJSON('emails.json', emails);
  console.log(`  ✅ Created ${emails.length} emails`);

  // ===================== TEMPLATES =====================
  const templates = [
    {
      id: uuidv4(),
      userId: adminId,
      name: 'Professional Welcome Email',
      subject: 'Welcome to {{company}}!',
      body: `<div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">Welcome Aboard! 🎉</h1>
    <p style="color: rgba(255,255,255,0.9); margin-top: 10px;">We're thrilled to have you join us</p>
  </div>
  <div style="padding: 30px; background: #f8fafc; border: 1px solid #e2e8f0;">
    <p style="color: #334155; font-size: 16px; line-height: 1.6;">Hi {{name}},</p>
    <p style="color: #334155; font-size: 16px; line-height: 1.6;">Welcome to <strong>{{company}}</strong>! Your account has been successfully created and you're all set to get started.</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="#" style="background: #667eea; color: white; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 16px;">Get Started Now</a>
    </div>
    <p style="color: #64748b; font-size: 14px;">If you have any questions, our support team is here to help 24/7.</p>
  </div>
  <div style="padding: 20px 30px; text-align: center; background: #1e293b; border-radius: 0 0 8px 8px;">
    <p style="color: #94a3b8; font-size: 12px; margin: 0;">© 2026 {{company}}. All rights reserved.</p>
  </div>
</div>`,
      category: 'welcome',
      favorite: true,
      usageCount: 47,
      createdAt: randomDate(28).toISOString(),
      updatedAt: randomDate(5).toISOString()
    },
    {
      id: uuidv4(),
      userId: adminId,
      name: 'Monthly Newsletter',
      subject: '{{month}} Newsletter - What\'s New',
      body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
  <div style="background: #0f172a; padding: 30px; text-align: center;">
    <h1 style="color: #38bdf8; margin: 0; font-size: 24px;">📬 Monthly Newsletter</h1>
    <p style="color: #94a3b8; margin-top: 8px;">{{month}} Edition</p>
  </div>
  <div style="padding: 30px;">
    <h2 style="color: #1e293b; border-bottom: 2px solid #38bdf8; padding-bottom: 10px;">Top Stories This Month</h2>
    <div style="margin: 20px 0; padding: 15px; background: #f1f5f9; border-radius: 8px;">
      <h3 style="color: #334155; margin-top: 0;">🚀 Feature Spotlight</h3>
      <p style="color: #64748b;">Discover our latest features designed to boost your productivity and streamline your workflow.</p>
    </div>
    <div style="margin: 20px 0; padding: 15px; background: #f1f5f9; border-radius: 8px;">
      <h3 style="color: #334155; margin-top: 0;">📊 Industry Insights</h3>
      <p style="color: #64748b;">Key trends and data-driven insights from the email marketing industry this month.</p>
    </div>
    <div style="margin: 20px 0; padding: 15px; background: #f1f5f9; border-radius: 8px;">
      <h3 style="color: #334155; margin-top: 0;">💡 Pro Tips</h3>
      <p style="color: #64748b;">Expert advice to optimize your email campaigns and increase engagement rates.</p>
    </div>
    <div style="text-align: center; margin-top: 30px;">
      <a href="#" style="background: #38bdf8; color: #0f172a; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-weight: bold;">Read Full Newsletter</a>
    </div>
  </div>
</div>`,
      category: 'newsletter',
      favorite: true,
      usageCount: 23,
      createdAt: randomDate(25).toISOString(),
      updatedAt: randomDate(3).toISOString()
    },
    {
      id: uuidv4(),
      userId: adminId,
      name: 'Product Launch Announcement',
      subject: 'Introducing {{product}} - The Future is Here',
      body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); padding: 40px; text-align: center; border-radius: 8px 8px 0 0;">
    <p style="color: rgba(255,255,255,0.8); text-transform: uppercase; letter-spacing: 3px; margin: 0; font-size: 12px;">Now Available</p>
    <h1 style="color: white; margin: 10px 0 0; font-size: 32px;">{{product}}</h1>
    <p style="color: rgba(255,255,255,0.9); font-size: 18px;">The future of email marketing is here</p>
  </div>
  <div style="padding: 30px; background: #fff;">
    <p style="color: #374151; font-size: 16px; line-height: 1.6;">We're incredibly excited to announce the launch of <strong>{{product}}</strong> — our most ambitious release yet.</p>
    <div style="display: flex; gap: 20px; margin: 25px 0;">
      <div style="flex: 1; text-align: center; padding: 20px; background: #fef3c7; border-radius: 8px;">
        <div style="font-size: 28px;">⚡</div>
        <h3 style="color: #92400e; margin: 8px 0 4px;">Lightning Fast</h3>
        <p style="color: #78716c; font-size: 13px; margin: 0;">3x faster performance</p>
      </div>
    </div>
    <div style="text-align: center; margin: 30px 0;">
      <a href="#" style="background: linear-gradient(135deg, #f59e0b, #ef4444); color: white; padding: 16px 40px; border-radius: 30px; text-decoration: none; font-weight: bold; font-size: 16px;">Try It Now →</a>
    </div>
  </div>
</div>`,
      category: 'marketing',
      favorite: false,
      usageCount: 12,
      createdAt: randomDate(20).toISOString(),
      updatedAt: randomDate(7).toISOString()
    },
    {
      id: uuidv4(),
      userId: adminId,
      name: 'Order Confirmation',
      subject: 'Order Confirmed - #{{orderNumber}}',
      body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
  <div style="background: #059669; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <div style="font-size: 48px;">✓</div>
    <h1 style="color: white; margin: 10px 0 0;">Order Confirmed!</h1>
    <p style="color: rgba(255,255,255,0.8);">Order #{{orderNumber}}</p>
  </div>
  <div style="padding: 30px;">
    <p style="color: #374151; font-size: 16px;">Hi {{name}},</p>
    <p style="color: #374151; font-size: 16px;">Thank you for your purchase! We've received your order and it's being processed.</p>
    <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 20px; margin: 20px 0;">
      <h3 style="color: #166534; margin-top: 0;">Order Summary</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 8px 0; color: #374151;">Item</td><td style="text-align: right; color: #374151;">{{item}}</td></tr>
        <tr><td style="padding: 8px 0; color: #374151;">Quantity</td><td style="text-align: right; color: #374151;">{{qty}}</td></tr>
        <tr style="border-top: 1px solid #86efac;"><td style="padding: 8px 0; color: #374151; font-weight: bold;">Total</td><td style="text-align: right; color: #374151; font-weight: bold;">{{total}}</td></tr>
      </table>
    </div>
    <div style="text-align: center; margin: 25px 0;">
      <a href="#" style="background: #059669; color: white; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-weight: bold;">Track Your Order</a>
    </div>
  </div>
</div>`,
      category: 'transactional',
      favorite: false,
      usageCount: 89,
      createdAt: randomDate(22).toISOString(),
      updatedAt: randomDate(2).toISOString()
    },
    {
      id: uuidv4(),
      userId: adminId,
      name: 'Security Alert Notification',
      subject: '🔒 Security Alert: {{alertType}}',
      body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: #dc2626; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <div style="font-size: 40px;">🔒</div>
    <h1 style="color: white; margin: 10px 0 0;">Security Alert</h1>
  </div>
  <div style="padding: 30px; background: #fff; border: 1px solid #fecaca;">
    <p style="color: #374151; font-size: 16px;">Hi {{name}},</p>
    <p style="color: #374151; font-size: 16px;">We detected unusual activity on your account. Here are the details:</p>
    <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0; border-radius: 0 4px 4px 0;">
      <p style="margin: 0; color: #991b1b;"><strong>Alert:</strong> {{alertType}}</p>
      <p style="margin: 5px 0 0; color: #991b1b;"><strong>Time:</strong> {{time}}</p>
      <p style="margin: 5px 0 0; color: #991b1b;"><strong>Location:</strong> {{location}}</p>
    </div>
    <p style="color: #374151;">If this was you, no action is needed. Otherwise, please secure your account immediately.</p>
    <div style="text-align: center; margin: 25px 0;">
      <a href="#" style="background: #dc2626; color: white; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: bold;">Secure My Account</a>
    </div>
  </div>
</div>`,
      category: 'notification',
      favorite: false,
      usageCount: 34,
      createdAt: randomDate(18).toISOString(),
      updatedAt: randomDate(4).toISOString()
    },
    {
      id: uuidv4(),
      userId: userId,
      name: 'Seasonal Promotion',
      subject: '🎄 {{season}} Sale - Up to {{discount}}% Off!',
      body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%); padding: 40px; text-align: center; border-radius: 8px 8px 0 0;">
    <p style="color: rgba(255,255,255,0.8); font-size: 14px; margin: 0;">LIMITED TIME OFFER</p>
    <h1 style="color: white; margin: 10px 0; font-size: 36px;">{{season}} SALE</h1>
    <div style="background: rgba(255,255,255,0.2); display: inline-block; padding: 10px 30px; border-radius: 30px;">
      <span style="color: white; font-size: 24px; font-weight: bold;">UP TO {{discount}}% OFF</span>
    </div>
  </div>
  <div style="padding: 30px; background: #fff;">
    <p style="color: #374151; font-size: 16px; text-align: center;">Don't miss our biggest sale of the season! Incredible deals on all products.</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="#" style="background: linear-gradient(135deg, #7c3aed, #db2777); color: white; padding: 16px 40px; border-radius: 30px; text-decoration: none; font-weight: bold; font-size: 18px;">Shop Now 🛍️</a>
    </div>
    <p style="color: #9ca3af; font-size: 12px; text-align: center;">Offer valid until {{expiry}}. Terms and conditions apply.</p>
  </div>
</div>`,
      category: 'marketing',
      favorite: true,
      usageCount: 56,
      createdAt: randomDate(15).toISOString(),
      updatedAt: randomDate(1).toISOString()
    },
    {
      id: uuidv4(),
      userId: userId,
      name: 'Event Invitation',
      subject: 'You\'re Invited: {{eventName}}',
      body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%); padding: 40px; text-align: center; border-radius: 8px 8px 0 0;">
    <p style="color: rgba(255,255,255,0.8); font-size: 14px; margin: 0;">YOU'RE INVITED</p>
    <h1 style="color: white; margin: 10px 0; font-size: 28px;">{{eventName}}</h1>
    <p style="color: rgba(255,255,255,0.9);">{{eventDate}} | {{eventLocation}}</p>
  </div>
  <div style="padding: 30px; background: #fff;">
    <p style="color: #374151; font-size: 16px;">Hi {{name}},</p>
    <p style="color: #374151; font-size: 16px;">We'd love for you to join us at <strong>{{eventName}}</strong>! This exclusive event brings together industry leaders for a day of insights and networking.</p>
    <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <p style="margin: 5px 0; color: #1e40af;"><strong>📅 Date:</strong> {{eventDate}}</p>
      <p style="margin: 5px 0; color: #1e40af;"><strong>📍 Location:</strong> {{eventLocation}}</p>
      <p style="margin: 5px 0; color: #1e40af;"><strong>🕐 Time:</strong> {{eventTime}}</p>
    </div>
    <div style="text-align: center; margin: 25px 0;">
      <a href="#" style="background: linear-gradient(135deg, #0ea5e9, #6366f1); color: white; padding: 14px 36px; border-radius: 6px; text-decoration: none; font-weight: bold;">RSVP Now</a>
    </div>
  </div>
</div>`,
      category: 'custom',
      favorite: false,
      usageCount: 18,
      createdAt: randomDate(12).toISOString(),
      updatedAt: randomDate(2).toISOString()
    },
    {
      id: uuidv4(),
      userId: userId,
      name: 'Password Reset',
      subject: 'Reset Your Password',
      body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
  <div style="background: #1e293b; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="color: white; margin: 0;">🔐 Password Reset</h1>
  </div>
  <div style="padding: 30px;">
    <p style="color: #374151; font-size: 16px;">Hi {{name}},</p>
    <p style="color: #374151; font-size: 16px;">We received a request to reset your password. Click the button below to create a new password.</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="#" style="background: #3b82f6; color: white; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: bold;">Reset Password</a>
    </div>
    <div style="background: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #92400e; margin: 0; font-size: 14px;">⚠️ This link will expire in 24 hours. If you didn't request a password reset, please ignore this email.</p>
    </div>
    <p style="color: #9ca3af; font-size: 12px;">For security, this request was received from {{device}} at {{time}}.</p>
  </div>
</div>`,
      category: 'transactional',
      favorite: false,
      usageCount: 102,
      createdAt: randomDate(10).toISOString(),
      updatedAt: randomDate(1).toISOString()
    }
  ];
  writeJSON('templates.json', templates);
  console.log(`  ✅ Created ${templates.length} templates`);

  // ===================== CAMPAIGNS =====================
  const campaigns = [
    {
      id: uuidv4(),
      userId: adminId,
      name: 'Summer Product Launch 2026',
      subject: '☀️ Summer Collection is Here - Exclusive Early Access',
      body: '<div style="font-family: Arial, sans-serif;"><h1 style="color: #f59e0b;">Summer Collection 2026</h1><p>Get exclusive early access to our hottest products this season.</p></div>',
      status: 'completed',
      recipients: ['sarah@techcorp.com', 'mike@innovatelab.io', 'lisa@globalreach.com', 'david@nexuscorp.net', 'emma@brightpath.org', 'james@digitaledge.co', 'olivia@startupzone.com', 'robert@cloudsync.io', 'amy@marketpro.com', 'chris@webflow.dev'],
      contactGroupId: null,
      scheduledAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
      stats: { sent: 10, delivered: 9, opened: 7, clicked: 4, bounced: 1 },
      templateId: null,
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: uuidv4(),
      userId: adminId,
      name: 'Weekly Newsletter - Tech Digest',
      subject: '📰 This Week in Tech: AI, Cloud, and More',
      body: '<div style="font-family: Arial, sans-serif;"><h1 style="color: #3b82f6;">Tech Digest Weekly</h1><p>Your curated roundup of the most important tech news this week.</p></div>',
      status: 'running',
      recipients: ['sarah@techcorp.com', 'mike@innovatelab.io', 'lisa@globalreach.com', 'david@nexuscorp.net', 'emma@brightpath.org', 'james@digitaledge.co', 'jennifer@datastream.ai', 'mark@codeforge.io'],
      contactGroupId: null,
      scheduledAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: null,
      stats: { sent: 5, delivered: 5, opened: 3, clicked: 1, bounced: 0 },
      templateId: null,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: uuidv4(),
      userId: adminId,
      name: 'Customer Onboarding Sequence',
      subject: 'Getting Started with MailMaster Pro',
      body: '<div style="font-family: Arial, sans-serif;"><h1 style="color: #10b981;">Welcome to MailMaster Pro</h1><p>Let us help you get set up and start sending amazing emails in minutes.</p></div>',
      status: 'scheduled',
      recipients: ['newuser1@example.com', 'newuser2@example.com', 'newuser3@example.com', 'newuser4@example.com', 'newuser5@example.com'],
      contactGroupId: null,
      scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: null,
      stats: { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0 },
      templateId: null,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: uuidv4(),
      userId: userId,
      name: 'Black Friday Mega Sale',
      subject: '🔥 Black Friday: 70% Off Everything!',
      body: '<div style="font-family: Arial, sans-serif;"><h1 style="color: #ef4444;">BLACK FRIDAY MEGA SALE</h1><p>Our biggest sale of the year! Don\'t miss these incredible deals.</p></div>',
      status: 'draft',
      recipients: ['sarah@techcorp.com', 'mike@innovatelab.io', 'lisa@globalreach.com', 'emma@brightpath.org', 'olivia@startupzone.com', 'amy@marketpro.com', 'rachel@mediaworks.com', 'sophia@designhub.co'],
      contactGroupId: null,
      scheduledAt: null,
      completedAt: null,
      stats: { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0 },
      templateId: null,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: uuidv4(),
      userId: userId,
      name: 'Q3 Client Re-engagement',
      subject: 'We Miss You! Come Back for a Special Offer',
      body: '<div style="font-family: Arial, sans-serif;"><h1 style="color: #8b5cf6;">We Miss You!</h1><p>It\'s been a while since we last connected. Here\'s a special offer just for you.</p></div>',
      status: 'paused',
      recipients: ['david@nexuscorp.net', 'chris@webflow.dev', 'alex@futuretech.net', 'jennifer@datastream.ai', 'mark@codeforge.io', 'rachel@mediaworks.com'],
      contactGroupId: null,
      scheduledAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: null,
      stats: { sent: 3, delivered: 3, opened: 2, clicked: 1, bounced: 0 },
      templateId: null,
      createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];
  writeJSON('campaigns.json', campaigns);
  console.log(`  ✅ Created ${campaigns.length} campaigns`);

  // ===================== CONTACTS =====================
  const contactData = [
    { name: 'Sarah Johnson', email: 'sarah.johnson@techcorp.com', phone: '+1-555-0101', company: 'TechCorp Industries', groups: ['Clients', 'VIP'], tags: ['tech', 'enterprise'] },
    { name: 'Michael Chen', email: 'mike.chen@innovatelab.io', phone: '+1-555-0102', company: 'InnovateLab', groups: ['Partners', 'Tech'], tags: ['startup', 'ai'] },
    { name: 'Lisa Patel', email: 'lisa.patel@globalreach.com', phone: '+1-555-0103', company: 'GlobalReach Media', groups: ['Clients', 'Marketing'], tags: ['media', 'marketing'] },
    { name: 'David Wilson', email: 'david.wilson@nexuscorp.net', phone: '+1-555-0104', company: 'Nexus Corporation', groups: ['Clients'], tags: ['enterprise', 'finance'] },
    { name: 'Emma Garcia', email: 'emma.garcia@brightpath.org', phone: '+1-555-0105', company: 'BrightPath Foundation', groups: ['Non-profit', 'Newsletter'], tags: ['nonprofit', 'education'] },
    { name: 'James Brown', email: 'james.brown@digitaledge.co', phone: '+1-555-0106', company: 'Digital Edge Solutions', groups: ['Partners', 'Tech'], tags: ['saas', 'cloud'] },
    { name: 'Olivia Taylor', email: 'olivia.taylor@startupzone.com', phone: '+1-555-0107', company: 'StartupZone Accelerator', groups: ['Partners'], tags: ['startup', 'investment'] },
    { name: 'Robert Martinez', email: 'robert.martinez@cloudsync.io', phone: '+1-555-0108', company: 'CloudSync Technologies', groups: ['Tech', 'Clients'], tags: ['cloud', 'infrastructure'] },
    { name: 'Amy Thompson', email: 'amy.thompson@marketpro.com', phone: '+1-555-0109', company: 'MarketPro Analytics', groups: ['Clients', 'Marketing'], tags: ['analytics', 'marketing'] },
    { name: 'Christopher Anderson', email: 'chris.anderson@webflow.dev', phone: '+1-555-0110', company: 'WebFlow Development', groups: ['Tech'], tags: ['web', 'development'] },
    { name: 'Jennifer Lee', email: 'jennifer.lee@datastream.ai', phone: '+1-555-0111', company: 'DataStream AI', groups: ['Tech', 'VIP'], tags: ['ai', 'data'] },
    { name: 'Mark Davis', email: 'mark.davis@codeforge.io', phone: '+1-555-0112', company: 'CodeForge Studios', groups: ['Partners', 'Tech'], tags: ['development', 'tools'] },
    { name: 'Rachel White', email: 'rachel.white@mediaworks.com', phone: '+1-555-0113', company: 'MediaWorks Creative', groups: ['Clients', 'Marketing'], tags: ['design', 'creative'] },
    { name: 'Alexander Nguyen', email: 'alex.nguyen@futuretech.net', phone: '+1-555-0114', company: 'FutureTech Innovations', groups: ['Tech', 'VIP'], tags: ['innovation', 'research'] },
    { name: 'Sophia Clark', email: 'sophia.clark@designhub.co', phone: '+1-555-0115', company: 'DesignHub Creative', groups: ['Partners'], tags: ['design', 'ux'] },
    { name: 'Daniel Kim', email: 'daniel.kim@quantumleap.com', phone: '+1-555-0116', company: 'QuantumLeap Computing', groups: ['Tech'], tags: ['quantum', 'research'] },
    { name: 'Maria Rodriguez', email: 'maria.rodriguez@greenwave.org', phone: '+1-555-0117', company: 'GreenWave Environmental', groups: ['Non-profit', 'Newsletter'], tags: ['environment', 'sustainability'] },
    { name: 'Thomas Harris', email: 'thomas.harris@blueocean.vc', phone: '+1-555-0118', company: 'Blue Ocean Ventures', groups: ['VIP', 'Partners'], tags: ['venture-capital', 'investment'] },
    { name: 'Natalie Brooks', email: 'natalie.brooks@sparkdigital.co', phone: '+1-555-0119', company: 'Spark Digital Agency', groups: ['Clients', 'Marketing'], tags: ['agency', 'digital-marketing'] },
    { name: 'William Foster', email: 'william.foster@irongate.io', phone: '+1-555-0120', company: 'IronGate Security', groups: ['Tech', 'Clients'], tags: ['security', 'cybersecurity'] },
    { name: 'Ashley Morgan', email: 'ashley.morgan@swiftcommerce.com', phone: '+1-555-0121', company: 'SwiftCommerce', groups: ['Clients'], tags: ['ecommerce', 'retail'] },
    { name: 'Kevin Zhang', email: 'kevin.zhang@neuralnet.ai', phone: '+1-555-0122', company: 'NeuralNet Systems', groups: ['Tech', 'Partners'], tags: ['ai', 'machine-learning'] },
    { name: 'Stephanie Adams', email: 'stephanie.adams@peakperform.co', phone: '+1-555-0123', company: 'Peak Performance Consulting', groups: ['Clients'], tags: ['consulting', 'hr'] },
    { name: 'Ryan Cooper', email: 'ryan.cooper@launchpad.dev', phone: '+1-555-0124', company: 'Launchpad Development', groups: ['Tech', 'Partners'], tags: ['development', 'mobile'] },
    { name: 'Emily Sanders', email: 'emily.sanders@horizonmedia.com', phone: '+1-555-0125', company: 'Horizon Media Group', groups: ['Marketing', 'Newsletter'], tags: ['media', 'publishing'] }
  ];

  const contacts = contactData.map((c, i) => ({
    id: uuidv4(),
    userId: i < 15 ? adminId : userId,
    name: c.name,
    email: c.email,
    phone: c.phone,
    company: c.company,
    groups: c.groups,
    tags: c.tags,
    notes: `Key contact at ${c.company}. Engaged with our platform since ${randomDate(30).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}.`,
    favorite: i % 6 === 0,
    createdAt: randomDate(28).toISOString(),
    updatedAt: randomDate(7).toISOString()
  }));
  writeJSON('contacts.json', contacts);
  console.log(`  ✅ Created ${contacts.length} contacts`);

  // ===================== ACTIVITY =====================
  const activityTypes = [
    { type: 'email_sent', description: 'Sent email: "Q3 Marketing Strategy Review" to sarah.johnson@techcorp.com' },
    { type: 'email_sent', description: 'Sent email: "Product Launch Announcement" to mike.chen@innovatelab.io' },
    { type: 'email_draft', description: 'Saved draft: "Partnership Opportunity with TechVentures"' },
    { type: 'email_sent', description: 'Sent email: "Monthly Newsletter - June 2026" to 8 recipients' },
    { type: 'campaign_created', description: 'Created campaign: "Summer Product Launch 2026"' },
    { type: 'campaign_scheduled', description: 'Scheduled campaign: "Weekly Newsletter - Tech Digest" for next Monday' },
    { type: 'campaign_completed', description: 'Campaign completed: "Summer Product Launch 2026" - 10 emails sent' },
    { type: 'contact_added', description: 'Added contact: Sarah Johnson (TechCorp Industries)' },
    { type: 'contact_added', description: 'Added contact: Michael Chen (InnovateLab)' },
    { type: 'contact_imported', description: 'Imported 12 contacts from CSV file' },
    { type: 'template_created', description: 'Created template: "Professional Welcome Email"' },
    { type: 'template_created', description: 'Created template: "Monthly Newsletter"' },
    { type: 'template_duplicated', description: 'Duplicated template: "Product Launch Announcement"' },
    { type: 'login', description: 'Logged in from Chrome on macOS' },
    { type: 'login', description: 'Logged in from Safari on iPhone' },
    { type: 'register', description: 'Account created successfully' },
    { type: 'profile_updated', description: 'Updated profile: changed notification preferences' },
    { type: 'email_sent', description: 'Sent email: "Invoice #INV-2026-0847" to david.wilson@nexuscorp.net' },
    { type: 'campaign_created', description: 'Created campaign: "Black Friday Mega Sale"' },
    { type: 'contact_added', description: 'Added contact: Emily Sanders (Horizon Media Group)' }
  ];

  const activities = activityTypes.map((a, i) => ({
    id: uuidv4(),
    userId: i % 3 === 0 ? userId : adminId,
    type: a.type,
    description: a.description,
    metadata: {},
    createdAt: randomDate(30).toISOString()
  }));

  // Sort by date descending
  activities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  writeJSON('activity.json', activities);
  console.log(`  ✅ Created ${activities.length} activity logs`);

  console.log('\n🎉 Seed data generation complete!');
  console.log('  📧 Login with: admin@mailmaster.com / admin123');
  console.log('  📧 Or with:    user@demo.com / demo123\n');
}

/**
 * Check if the users.json file is empty and seed if so
 */
function seedIfEmpty() {
  const users = readJSON('users.json');
  if (!users || users.length === 0) {
    console.log('📂 No users found. Seeding initial data...');
    generateSeedData();
    return true;
  }
  return false;
}

// If run directly as a script
if (require.main === module) {
  generateSeedData();
}

module.exports = { seedIfEmpty, generateSeedData };
