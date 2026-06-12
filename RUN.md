# MailMaster Pro — Quick Start Run Guide

MailMaster Pro is an advanced email sending and campaign management platform built with React, Vite, Express, and JSON-based file storage. This guide helps you get the application installed and running locally in under 5 minutes.

---

## Quick Start

### Prerequisites

Before setting up the project, ensure you have the following installed:
* **Node.js**: `v18.x` or higher (tested on Node v20/v24)
* **npm**: `v9.x` or higher
* **Operating System**: macOS, Windows, or Linux compatible

### Installation

1. **Clone the Repository** (or navigate to the project root directory):
   ```bash
   cd mailSender
   ```

2. **Install All Dependencies**:
   A convenience script is provided in the root `package.json` to install dependencies in the root, client, and server folders simultaneously:
   ```bash
   npm run install:all
   ```
   *Alternatively, you can install them manually in each directory:*
   ```bash
   npm install && cd server && npm install && cd ../client && npm install
   ```

---

## Commands Reference

Run these commands from the root directory:

| Command | Action |
| :--- | :--- |
| `npm run install:all` | Installs dependencies in the root, `/server`, and `/client` |
| `npm run dev` | Starts both the Backend API server and Vite Frontend concurrently |
| `npm run server` | Starts only the Express backend development server |
| `npm run client` | Starts only the Vite frontend dev server |
| `npm run build` | Compiles the client React app for production |

---

## Network URLs & Access Points

* **Frontend URL**: [http://localhost:5173](http://localhost:5173) (Falls back to `http://localhost:5174` if port 5173 is in use)
* **Backend API URL**: [http://localhost:5001](http://localhost:5001)
* **Backend Health Check**: [http://localhost:5001/api/health](http://localhost:5001/api/health)

---

## Default Login Credentials

Upon first startup, the server automatically generates and seeds mock data into `/server/data/users.json`. You can log in using either of the following accounts:

* **Administrator Account**:
  * **Email**: `admin@mailmaster.com`
  * **Password**: `admin123`
* **Demo/User Account**:
  * **Email**: `user@demo.com`
  * **Password**: `demo123`

---

## Environment Variables

No heavy environment variables are required! The application seeds data dynamically and stores files locally in `/server/data/`.
* **`PORT`** *(Optional)*: Specifies the port the backend runs on (defaults to `5001`).

---

## Project Folder Overview

```
mailSender/
├── package.json          # Root scripts to orchestrate client and server
├── client/               # React + Vite frontend application
│   ├── src/              # Page views, contexts, and custom UI components
│   └── package.json      # Client package dependencies
└── server/               # Express.js REST API backend
    ├── controllers/      # Route request handler logic
    ├── data/             # JSON local database (auto-created on run)
    ├── routes/           # Express API endpoints
    └── package.json      # Server package dependencies
```

---

## Common Issues & Fixes

### 1. Port 5173 is already in use
* **Symptom**: Vite starts the application on port `5174` instead of `5173`.
* **Fix**: This is perfectly normal behavior if another Vite server is active. The application will function correctly. Simply open [http://localhost:5174](http://localhost:5174) in your browser.

### 2. React does not provide an export named 'default'
* **Symptom**: White screen on load with browser console error `SyntaxError: The requested module '/node_modules/react/index.js' does not provide an export named 'default'`.
* **Fix**: Clear Vite's pre-bundled ESM dependency cache. Run the following command in the `/client` folder:
  ```bash
  cd client && rm -rf node_modules/.vite && npx vite --force
  ```

### 3. Console Ninja / NODE_OPTIONS Connection Failures
* **Symptom**: Backend or frontend startup crashes with `Error: connect ECONNREFUSED 127.0.0.1:64449` due to editor extension instrumentation.
* **Fix**: Disable the node option injections by running the startup script with `unset NODE_OPTIONS`:
  ```bash
  unset NODE_OPTIONS && npm run dev
  ```

---

## How to Stop the Application

To shut down the active servers:
1. Press `Ctrl + C` in the terminal where the dev script is running.
2. The concurrency runner will automatically kill both the backend node server and frontend vite processes.

---

## Expected Successful Startup Output

When running `npm run dev`, you should see output similar to:

```text
[0] Loading seedData...
[0] Running seedIfEmpty...
[0] Finished seedIfEmpty...
[0] Starting app.listen...
[0] 
[0] ╔══════════════════════════════════════════════════╗
[0] ║           MailMaster Pro API Server              ║
[0] ╠══════════════════════════════════════════════════╣
[0] ║  🚀 Server running on http://localhost:5001      ║
[0] ║  📧 API Base URL: /api                           ║
║  💚 Health Check: /api/health                    ║
[0] ╚══════════════════════════════════════════════════╝
...
[1]   VITE v5.4.21  ready in 1400 ms
[1]   ➜  Local:   http://localhost:5173/
```

---

## Verification Checklist

Use the checklist below to verify the setup is successful:
* [ ] **Frontend loads**: Navigating to `http://localhost:5173` shows the login dashboard.
* [ ] **Backend starts**: Accessing `http://localhost:5001/api/health` returns `{"success":true,"message":"MailMaster Pro API is running"}`.
* [ ] **Login works**: Entering `admin@mailmaster.com` with password `admin123` redirects to the main workspace.
* [ ] **Dashboard loads**: Stat widgets (Total Sent, Drafts, Scheduled) render values and charts display graphs.
* [ ] **All routes accessible**: Clicking through Sidebar items (Compose, Templates, Campaigns, Contacts) works with no console errors.
