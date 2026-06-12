# 📧 MailMaster Pro

> An advanced email sending & campaign management platform built with React, Vite, and Express.js. A portfolio-ready SaaS application inspired by Mailchimp.

![React](https://img.shields.io/badge/React-18-61dafb?logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite)
![Express](https://img.shields.io/badge/Express-4-000?logo=express)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

### 🔐 Authentication
- User Registration & Login with JWT
- Protected Routes & Remember Me
- Profile Management with Avatar Upload

### 📊 Dashboard
- Real-time statistics (Total Sent, Drafts, Scheduled)
- Interactive charts powered by Recharts
- Recent activity feed
- Campaign performance overview

### ✉️ Email Composer
- Rich Text Editor (React Quill)
- Multiple recipients with CC/BCC
- File attachments
- Save as draft with auto-save
- Email preview & template selection

### 📋 Template Management
- Create, edit, duplicate & delete templates
- Template categories (Marketing, Newsletter, etc.)
- Search & filter templates
- Favorites system

### 🚀 Campaign Management
- Create & schedule campaigns
- Campaign status tracking (Draft → Scheduled → Running → Completed)
- Campaign analytics (open rate, click rate)
- Campaign history

### 👥 Contact Manager
- Add, edit & delete contacts
- Import/Export CSV
- Contact groups & tags
- Advanced search & filters

### 📈 Analytics
- Daily, Weekly & Monthly statistics
- Email performance dashboard
- Area, Bar, Line & Pie charts
- Campaign comparison analytics

### 🎨 Advanced UI
- Modern glassmorphism design
- Dark & Light mode with smooth transitions
- Framer Motion animations
- Responsive layout (mobile-first)
- Toast notifications
- Loading skeletons
- Global search with keyboard shortcuts

---

## 🏗️ Architecture

```
mailmaster-pro/
├── client/                    # React + Vite Frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── ui/            # Button, Input, Modal, Card, etc.
│   │   │   ├── layout/        # Sidebar, Header, MainLayout
│   │   │   ├── charts/        # Recharts wrapper components
│   │   │   ├── email/         # Email Composer & Preview
│   │   │   └── common/        # ErrorBoundary, ProtectedRoute
│   │   ├── pages/             # Route pages
│   │   ├── context/           # React Context providers
│   │   ├── hooks/             # Custom React hooks
│   │   ├── services/          # API service layer
│   │   └── utils/             # Utilities & constants
│   └── ...
├── server/                    # Express.js Backend
│   ├── controllers/           # Request handlers
│   ├── routes/                # API route definitions
│   ├── services/              # Business logic & data access
│   ├── middleware/            # Auth & validation middleware
│   ├── data/                  # JSON file storage
│   └── utils/                 # Helpers & seed data
└── package.json               # Root with concurrently
```

### Key Design Decisions
- **Repository Pattern**: All data access goes through `dataService.js`, making database migration seamless
- **Service Layer**: Business logic separated from route handlers
- **Context API**: Global state management without external libraries
- **Custom Hooks**: Reusable logic (useAuth, useDebounce, useAutoSave, etc.)

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/mailmaster-pro.git
cd mailmaster-pro

# Install all dependencies (root, server, client)
npm run install:all

# Start development servers (both frontend & backend)
npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

### Default Login
```
Email: admin@mailmaster.com
Password: admin123
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5 |
| Styling | Vanilla CSS (Glassmorphism, CSS Custom Properties) |
| Animations | Framer Motion |
| Charts | Recharts |
| Rich Text Editor | React Quill |
| State Management | React Context API |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Backend | Express.js |
| Authentication | JWT + bcryptjs |
| File Upload | Multer |
| CSV Processing | csv-parser, json2csv |
| Data Storage | JSON Files + LocalStorage |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get user profile |
| PUT | `/api/auth/profile` | Update profile |
| GET | `/api/emails` | List all emails |
| POST | `/api/emails` | Create email |
| PUT | `/api/emails/:id` | Update email |
| DELETE | `/api/emails/:id` | Delete email |
| GET | `/api/templates` | List templates |
| POST | `/api/templates` | Create template |
| POST | `/api/templates/:id/duplicate` | Duplicate template |
| GET | `/api/campaigns` | List campaigns |
| POST | `/api/campaigns` | Create campaign |
| POST | `/api/campaigns/:id/schedule` | Schedule campaign |
| GET | `/api/contacts` | List contacts |
| POST | `/api/contacts/import` | Import CSV |
| GET | `/api/contacts/export` | Export CSV |
| GET | `/api/analytics/overview` | Dashboard analytics |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/⌘ + K` | Global Search |
| `Ctrl/⌘ + N` | New Email |
| `Ctrl/⌘ + S` | Save Draft |
| `Ctrl/⌘ + D` | Toggle Dark Mode |

---

## 🔮 Future Enhancements

- [ ] Real SMTP integration (Nodemailer)
- [ ] PostgreSQL/MongoDB database
- [ ] Email scheduling with cron jobs
- [ ] A/B testing for campaigns
- [ ] Team collaboration features
- [ ] Webhook integrations
- [ ] Email tracking pixels

---

## 📄 License

MIT License — feel free to use this project for your portfolio!

---

Built with ❤️ as a portfolio showcase project.
