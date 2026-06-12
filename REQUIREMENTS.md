# MailMaster Pro — Technical Requirements & Specifications

This document defines the system specifications, library dependencies, deployment instructions, architecture, and maintenance guidelines required to successfully set up, run, and scale the MailMaster Pro platform.

---

# System Requirements

## Operating Systems
* **macOS**: OS X 10.15 (Catalina) or higher (tested on macOS Sonoma).
* **Windows**: Windows 10 or 11 (WSL2 optional but recommended for developer convenience).
* **Linux**: Ubuntu 20.04 LTS or newer (Debian/CentOS supported).

## Software Requirements
* **Node.js**: `v18.x.x` or `v20.x.x` (LTS versions are highly recommended). Supported up to `v24.x.x`.
* **npm**: `v9.x.x` or higher.
* **Git**: `v2.x.x` or higher (for source version control).

## Hardware Requirements
* **RAM**: 
  * *Minimum*: 4 GB
  * *Recommended*: 8 GB or higher (to comfortably run concurrent dev servers, builder compilers, and IDE tooling).
* **Storage**: 
  * *Minimum*: 300 MB of free storage (primarily for node_modules directories).
  * *Recommended*: 1 GB or more to handle local data backups and uploaded avatars/CSVs.

---

# Project Dependencies

The project is structured as a monorepo-style setup containing a root orchestrator, an `/server` backend API, and a `/client` Vite React frontend.

## 1. Root Orchestrator
Defined in `/package.json`:
* **`concurrently` (`^8.2.2`)**: Runs the backend server and client frontend dev servers simultaneously under a single terminal interface.

## 2. Backend API Dependencies
Defined in `/server/package.json`:
* **`express` (`^4.18.2`)**: High-performance routing framework for standard REST API endpoints.
* **`bcryptjs` (`^2.4.3`)**: Pure Javascript implementation of password hashing (no native binaries required).
* **`cors` (`^2.8.5`)**: Provides middleware for cross-origin request policies between port `5001` (backend) and `5173`/`5174` (frontend).
* **`jsonwebtoken` (`^9.0.2`)**: Signs and decodes JSON Web Tokens (JWT) for stateless session authorization.
* **`multer` (`^1.4.5-lts.1`)**: Middleware handles multipart form-data for contact list CSV and user avatar uploads.
* **`uuid` (`^9.0.0`)**: Generates cryptographically secure v4 UUIDs for data identifiers.
* **`csv-parser` (`^3.0.0`)**: Parses CSV file streams into JSON structures when importing contact directories.
* **`json2csv` (`^6.0.0-alpha.2`)**: Converts JSON database records to CSV spreadsheet files for exporting.

## 3. Frontend Client Dependencies
Defined in `/client/package.json`:
* **`react` & `react-dom` (`^18.2.0`)**: Component-based user interface library.
* **`react-router-dom` (`^6.20.0`)**: Multi-page routing, query parameter parsing, and route guards.
* **`axios` (`^1.6.2`)**: Promise-based HTTP client to consume endpoints with intercepter middleware for authorization headers.
* **`framer-motion` (`^10.16.5`)**: Hardware-accelerated interface transition animations and springy toggle states.
* **`recharts` (`^2.10.3`)**: SVG chart library mapped to CSS styling colors to draw performance and delivery rates.
* **`react-quill` (`^2.0.0`)**: WYSIWYG rich text editor for writing email body content.
* **`react-hot-toast` (`^2.4.1`)**: Lightweight push notification popups.
* **`lucide-react` (`^0.294.0`)**: High-quality SVG icon set.

---

# Installation Guide

To set up MailMaster Pro on a fresh workstation:

1. **Verify Software Environment**:
   ```bash
   node -v
   npm -v
   ```
2. **Download Repository**:
   ```bash
   git clone <repository_url> mailmaster-pro
   cd mailmaster-pro
   ```
3. **Execute Monorepo Dependency Setup**:
   This runs an automated sequence installing root dependencies, navigating to `/server` and `/client`, and installing their dependencies respectively:
   ```bash
   npm run install:all
   ```

---

# Environment Configuration

The application is designed to run out-of-the-box using built-in defaults:

* **Backend Port Configuration**: The server checks for a `PORT` environment variable. If missing, it defaults to port `5001`.
* **Database File Storage**: Data records are persisted directly to `/server/data/` inside `.json` tables. No external database instance (e.g. MongoDB, PostgreSQL) is required.
* **Vite Proxy Configuration**: The Vite dev server proxies request paths starting with `/api` directly to `http://localhost:5001`. If the backend port is modified, the target URL in `/client/vite.config.js` should be updated accordingly.

---

# Build Instructions

### Development Environment
To launch both client and server development servers concurrently:
```bash
npm run dev
```

### Production Build compilation
To build the static React frontend files into high-performance, minimized production assets:
```bash
npm run build
```
This writes the compiled assets (`index.html`, minified CSS/JS chunks) to the `/client/dist/` directory.

### Production Preview
To preview the compiled assets locally before deployment:
```bash
cd client
npm run preview
```

---

# Troubleshooting

### 1. Port Collision / Address In Use
* **Problem**: Port `5000` is blocked on macOS due to AirPlay Receiver listening.
* **Solution**: The backend port default has been hardcoded to `5001`. If port `5001` or `5173` is blocked, you can kill the conflicting process:
  ```bash
  kill -9 $(lsof -t -i:5001)
  kill -9 $(lsof -t -i:5173)
  ```

### 2. Node Version Mismatch
* **Problem**: Certain packages fail to compile on old versions of Node.js.
* **Solution**: Update Node to the latest LTS version (`v18+` or `v20+`). Use an version manager like `nvm`:
  ```bash
  nvm install 20
  nvm use 20
  ```

### 3. Vite Dependency Cache Corruption
* **Problem**: Encountering `Uncaught SyntaxError: The requested module '/node_modules/react/index.js' does not provide an export named 'default'` in the browser console.
* **Solution**: Run a forced pre-bundling reload:
  ```bash
  cd client && rm -rf node_modules/.vite && npx vite --force
  ```

### 4. Console Ninja / NODE_OPTIONS Conflicts
* **Problem**: Node process crashes with `ECONNREFUSED` connection attempts.
* **Solution**: Prepend `unset NODE_OPTIONS` when starting the servers to disable the extension's hook:
  ```bash
  unset NODE_OPTIONS && npm run dev
  ```

---

# Project Architecture

## Directory Blueprint
```text
mailSender/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/       # Header, Sidebar, MainLayout wrappers
│   │   │   ├── ui/           # Toggle, Button, Select, Badge, Modal controls
│   │   │   └── charts/       # Recharts configuration wrappers
│   │   ├── context/          # Auth, Theme, and App global states
│   │   ├── pages/            # Page view controllers (Dashboard, Campaigns, Contacts, etc.)
│   │   └── services/         # Axios API backend client services
│   └── vite.config.js        # Vite compiler and API proxy settings
└── server/
    ├── controllers/          # Endpoint router request controllers
    ├── data/                 # JSON file tables (users, emails, campaigns, etc.)
    ├── middleware/           # JWT verification & multer files filter
    ├── routes/               # API endpoint route paths
    └── services/             # Repository layer for data persistence
```

* **Routing**: Managed client-side by `react-router-dom` in `/client/src/App.jsx`, which routes authenticated users through `/client/src/components/common/ProtectedRoute.jsx` wrappers.
* **Storage**: Backend queries retrieve and append records from raw JSON file tables inside `/server/data/` using synchronous repository files located in `/server/services/dataService.js`.

---

# Security Notes

* **Stateless JWT Handshake**: Upon successful login, the server returns a signed token. The client stores this in `localStorage` and appends it to subsequent request headers using `Axios` interceptors.
* **JWT Secret**: Hardcoded inside `/server/services/authService.js`. In production, this should be bound to an environment variable (`process.env.JWT_SECRET`).
* **Bcrypt Password Storage**: Plaintext passwords are never saved. They are hashed using `bcryptjs` with configured salt rounds before storage.
* **Upload Sanitization**: The multer middleware filters incoming files based on file extensions and limits sizes to `10MB` to prevent filesystem overload.

---

# Deployment Preparation

### Pre-Deployment Checklist
1. Ensure all environment configurations (like API proxy) point to correct production host names.
2. Run `npm run build` locally to ensure no compiler diagnostics throw errors.
3. Configure your server provider (e.g. Heroku, AWS, Vercel, DigitalOcean) to build client assets and serve backend endpoints securely over HTTPS.
4. Replace the static `mailmaster-pro-secret-key-2024` with a secure random string token set via environmental variables.

---

# Maintenance Guide

### How to Update Dependencies
To check and safely update out-of-date library versions:
```bash
npm outdated
npm update
```

### How to Add New Features
1. **API Endpoints**: Declare endpoint path in `/server/routes/`, write request handlers in `/server/controllers/`, and handle filesystem entries via `/server/services/dataService.js`.
2. **Frontend Service**: Add api request methods to corresponding file in `/client/src/services/`.
3. **Frontend Page Views**: Add user elements inside `/client/src/pages/` and map path router endpoints inside `/client/src/App.jsx`.

### How to Debug Issues
* **Server-side**: Run using standard Node debugging configurations or review trace output in standard logging streams.
* **Client-side**: Open Google Chrome developer console or inspect HMR details inside VS Code logs.
