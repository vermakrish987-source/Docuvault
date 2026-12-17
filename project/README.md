# DocuVault — Secure Personal Document Management System

DocuVault is a secure, personal document management web application designed with a 10 GB storage quota per user, isolated per-user file directories, extension-based categorization, granular sharing controls, and activity audit logging.

---

## Table of Contents
1. [System Architecture & Overview](#system-architecture--overview)
2. [How Frontend, Backend & Database Work Together](#how-frontend-backend--database-work-together)
3. [Storage Architecture & 10 GB Quota Isolation](#storage-architecture--10-gb-quota-isolation)
4. [Module-by-Module Breakdown](#module-by-module-breakdown)
   - [Frontend Modules (`frontend/src/`)](#frontend-modules-frontendsrc)
   - [Backend Modules (`backend/`)](#backend-modules-backend)
5. [Database Models & Schemas](#database-models--schemas)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [Installation & Setup](#installation--setup)

---

## System Architecture & Overview

DocuVault follows a decoupled Client-Server architecture:

```
[ Client Browser (React + Vite + Tailwind) ]
                     │  ▲
        REST API     │  │  JWT Authenticated
        (JSON/Blob)  ▼  │  Multipart Uploads
 [ Node.js / Express Backend Server ]
         │                     │
         ▼                     ▼
[ MongoDB Database ]    [ Local Disk Storage ]
- User Accounts         - backend/uploads/
- Document Metadata       └── file-1.pdf
- Sharing Rules           └── file-2.png
- Audit Activity Logs   (10 GB Quota Per User)
```

---

## How Frontend, Backend & Database Work Together

1. **Authentication Flow**:
   - The user registers or signs in through `AuthLanding.jsx`.
   - The backend `authController.js` validates credentials, hashes passwords with `bcryptjs`, and signs a JSON Web Token (JWT).
   - The frontend stores this JWT in tab-isolated `sessionStorage` and injects it into every HTTP request via an `Axios` interceptor in `api.js`. Closing the tab automatically terminates the session and logs the user out, while keeping them signed in during page refreshes and protecting other open tabs.
   - When the user visits the app, `AuthContext.jsx` calls `/api/auth/me` to restore the user's session and profile.

2. **Upload & Storage Flow**:
   - When a user uploads a file, `UploadModal.jsx` pre-checks if `file.size` exceeds the user's remaining storage quota.
   - The file is transmitted as `multipart/form-data` to `/api/documents/upload`.
   - `authMiddleware.js` verifies the JWT and attaches `req.user`.
   - `uploadMiddleware.js` handles multer storage saving the physical file directly into `backend/uploads/` with unique timestamp and random identifier.
   - `documentController.js` checks if adding `file.size` exceeds the user's 10 GB limit (`storageLimit`). If valid:
     - Automatically resolves the document category (PDFs, Images, Spreadsheets, etc.) via `categoryResolver.js`.
     - Stores the file metadata (`filePath`, `title`, `fileSize`, `mimeType`, `owner`) in MongoDB.
     - Increments the user's `usedStorage` in MongoDB.
     - Logs the event in `ActivityLog`.
     - Returns the document and updated storage metrics (`usedStorage`, `usedBytes`).
   - The frontend receives the response, immediately updates `storageStats`, refreshes the user context, and triggers an animated update on the `StorageMeter`.

3. **Document Access & Download Flow**:
   - Whenever a file is viewed or downloaded, `documentController.js` validates whether the requesting user is the owner or has received shared permissions (`view` or `download`).
   - Physical files are read from `doc.filePath` using Node's streaming APIs (`fs.createReadStream`) or `res.download()`.

4. **Sharing & Collaboration Flow**:
   - **User-to-User Sharing**: A user shares a document by the recipient's registered email with either `view` or `download` permissions. The recipient can see it under their "Shared with Me" view.
   - **Public Shareable Links**: The owner generates a cryptographic UUID token with configurable expiration days and permission level. Anyone with the URL can view/download the document via `PublicShareView.jsx` without having an account.

---

## Storage Architecture & 10 GB Quota Isolation

### 1. Database vs. Physical Storage Separation
- **MongoDB Database**: Holds **only metadata** (titles, MIME types, timestamps, categories, and references). Each document record takes only ~1–2 KB. Even on MongoDB Atlas's 512 MB free tier, you can store metadata for hundreds of thousands of files.
- **Physical Disk Storage**: Files are saved securely on the server's disk directly in `backend/uploads/` with high-entropy unique filenames to avoid naming collisions.

### 2. Disk Storage Structure
Uploads are stored inside `backend/uploads/`:
```
backend/uploads/
├── 1791196090180-413030124.pdf
├── 1791196234120-984371891.png
├── 1791197120150-120485912.docx
├── 1791197890123-559102485.zip
└── .gitkeep
```
- Each file has a cryptographic timestamp and random suffix.
- Fast, reliable disk I/O without nested directory overhead.

### 3. Real-Time Storage Slider
- Each user receives an independent **10 GB storage quota** (`10 * 1024 * 1024 * 1024` bytes).
- When a file is uploaded or deleted:
  - The backend recalculates `usedStorage` and updates both the User model and aggregated breakdown statistics.
  - The frontend `Sidebar.jsx` and `StorageMeter.jsx` automatically adapt and show dynamic formats (`KB`, `MB`, or `GB` used out of `10 GB max`).
  - The progress bar features a smooth gradient with color states:
    - **Indigo**: Normal usage (< 70%)
    - **Amber**: High usage (70% – 90%)
    - **Rose**: Quota near limit (> 90%)

---

## Module-by-Module Breakdown

### Frontend Modules (`frontend/src/`)

| File / Component | Type | Responsibility |
| :--- | :--- | :--- |
| [`App.jsx`](file:///d:/mini_project/version2.0/frontend/src/App.jsx) | Main Page Component | Orchestrates state for documents, filters, active modal views, storage stats fetching, and public share URL detection. |
| [`context/AuthContext.jsx`](file:///d:/mini_project/version2.0/frontend/src/context/AuthContext.jsx) | React Context | Manages authentication state (`user`, `token`, `loading`), user registration with username support, login, logout, and `refreshUser()`. |
| [`services/api.js`](file:///d:/mini_project/version2.0/frontend/src/services/api.js) | Axios Service | Configured Axios HTTP client instance with `baseURL: /api` and an automatic Authorization Bearer token interceptor. |
| [`components/Sidebar.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/Sidebar.jsx) | UI Component | Left navigation bar. Houses views ("All Documents", "Shared with Me", "Audit & Activity"), category filters, and the `StorageMeter`. |
| [`components/Topbar.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/Topbar.jsx) | UI Component | Top navigation header with real-time search input, user initials avatar, and `@username` badge. |
| [`components/StorageMeter.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/StorageMeter.jsx) | UI Component | Responsive storage progress bar. Formats storage dynamically (KB/MB/GB), shows quota percentage, and animates width changes. |
| [`components/CategoryCards.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/CategoryCards.jsx) | UI Component | Interactive filter cards displaying file counts and byte sizes for PDFs, Documents, Spreadsheets, Images, Archives, and Others. |
| [`components/DocumentList.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/DocumentList.jsx) | UI Component | Primary document table. Lists files with file size, creation date, category pill, and action buttons (Preview, Download, Share, Delete). |
| [`components/SharedWithMeList.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/SharedWithMeList.jsx) | UI Component | Lists files shared by other users, detailing who shared it, the granted permission (`view` or `download`), and action triggers. |
| [`components/UploadModal.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/UploadModal.jsx) | Modal Component | Drag-and-drop file upload dialog with title input, extension preview, and client-side storage quota validation. |
| [`components/PreviewModal.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/PreviewModal.jsx) | Modal Component | Embedded previewer supporting inline display of images, PDFs (via browser iframe/object), and plain text documents. |
| [`components/ShareModal.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/ShareModal.jsx) | Modal Component | Multi-tab sharing dialog: user search by email with permission selector, plus shareable tokenized link generation with expiry options. |
| [`components/ActivityLogModal.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/ActivityLogModal.jsx) | Modal Component | Security audit inspector displaying chronological logs of uploads, downloads, views, deletions, IP addresses, and User-Agents. |
| [`components/AuthModal.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/AuthModal.jsx) | Modal Component | Sign In and Create Account dialog with dedicated username, full name, email, and password fields. |
| [`components/PublicShareView.jsx`](file:///d:/mini_project/version2.0/frontend/src/components/PublicShareView.jsx) | Standalone View | Public viewer rendered when accessing `/share/:token`, allowing guest download/preview according to link permissions. |

---

### Backend Modules (`backend/`)

| File / Module | Type | Responsibility |
| :--- | :--- | :--- |
| [`server.js`](file:///d:/mini_project/version2.0/backend/server.js) | Server Entry Point | Initializes Express app, connects to MongoDB via `config/db.js`, configures CORS and JSON parsers, registers API routes, and handles global errors. |
| [`config/db.js`](file:///d:/mini_project/version2.0/backend/config/db.js) | Database Config | Establishes Mongoose connection with MongoDB using `MONGO_URI` from `.env`. |
| [`models/User.js`](file:///d:/mini_project/version2.0/backend/models/User.js) | Mongoose Model | Schema for users (`name`, `username`, `email`, `password`, `usedStorage`, `storageLimit` [10GB default], `role`). |
| [`models/Document.js`](file:///d:/mini_project/version2.0/backend/models/Document.js) | Mongoose Model | Schema for documents (`title`, `originalName`, `filePath`, `fileSize`, `extension`, `mimeType`, `category`, `owner`, `sharedWith`, `shareableLink`, `isDeleted`). |
| [`models/ActivityLog.js`](file:///d:/mini_project/version2.0/backend/models/ActivityLog.js) | Mongoose Model | Schema for audit records (`actor`, `action`, `document`, `details`, `ipAddress`, `userAgent`, `createdAt`). |
| [`middlewares/authMiddleware.js`](file:///d:/mini_project/version2.0/backend/middlewares/authMiddleware.js) | Express Middleware | Decodes JWT token from `Authorization: Bearer <token>` or query param, verifies signature, and attaches user to `req.user`. |
| [`middlewares/uploadMiddleware.js`](file:///d:/mini_project/version2.0/backend/middlewares/uploadMiddleware.js) | Express Middleware | Multer disk storage engine saving files directly into `backend/uploads/` with 100 MB per-file limit. |
| [`controllers/authController.js`](file:///d:/mini_project/version2.0/backend/controllers/authController.js) | Controller | Handles user registration with username deduplication, password hashing via bcrypt, user login with JWT signing, and `/auth/me`. |
| [`controllers/documentController.js`](file:///d:/mini_project/version2.0/backend/controllers/documentController.js) | Controller | Handles document upload (10GB quota enforcement), document listing, inline viewing, downloading, soft-deleting, and storage aggregation stats. |
| [`controllers/shareController.js`](file:///d:/mini_project/version2.0/backend/controllers/shareController.js) | Controller | Handles direct sharing with users, revoking shares, listing "Shared with Me", generating expiring public links, and serving shared tokens. |
| [`controllers/activityController.js`](file:///d:/mini_project/version2.0/backend/controllers/activityController.js) | Controller | Fetches paginated activity logs for the authenticated user's audit trail. |
| [`utils/categoryResolver.js`](file:///d:/mini_project/version2.0/backend/utils/categoryResolver.js) | Helper Utility | Inspects file extension to assign one of 6 categories: `PDFs`, `Documents`, `Spreadsheets`, `Images`, `Archives`, or `Others`. |
| [`utils/activityLogger.js`](file:///d:/mini_project/version2.0/backend/utils/activityLogger.js) | Helper Utility | Asynchronously creates an `ActivityLog` entry capturing action types, file IDs, client IP, and browser User-Agent. |
| [`routes/*.js`](file:///d:/mini_project/version2.0/backend/routes) | Route Handlers | Maps REST API endpoints to their respective controller functions (`authRoutes`, `documentRoutes`, `shareRoutes`, `activityRoutes`). |

---

## Database Models & Schemas

### 1. User Schema (`User`)
```javascript
{
  name: String,               // User's full name
  username: String,           // Unique safe handle, determines folder in uploads/<username>
  email: String,              // Unique email address
  password: String,           // Bcrypt hashed password (hidden from queries by default)
  usedStorage: Number,        // Total bytes currently stored (default: 0)
  storageLimit: Number,       // Maximum quota in bytes (default: 10,737,418,240 = 10 GB)
  role: String                // 'user' | 'admin'
}
```

### 2. Document Schema (`Document`)
```javascript
{
  title: String,              // Human-readable document title
  originalName: String,       // Original file name (e.g. "report.pdf")
  filePath: String,           // Physical disk location (e.g. ".../uploads/john/1791...pdf")
  fileSize: Number,           // Size in bytes
  extension: String,          // Extension without dot (e.g. "pdf")
  mimeType: String,           // MIME type (e.g. "application/pdf")
  category: String,           // 'PDFs' | 'Documents' | 'Spreadsheets' | 'Images' | 'Archives' | 'Others'
  owner: ObjectId,            // Reference to User
  sharedWith: [
    {
      user: ObjectId,         // Reference to recipient User
      permission: String,     // 'view' | 'download'
      grantedAt: Date
    }
  ],
  shareableLink: {
    token: String,            // Cryptographic UUID for public link
    isActive: Boolean,        // Enable / disable switch
    permission: String,       // 'view' | 'download'
    expiresAt: Date           // Link expiration timestamp
  },
  isDeleted: Boolean          // Soft delete flag
}
```

### 3. ActivityLog Schema (`ActivityLog`)
```javascript
{
  actor: ObjectId,            // Reference to User who performed the action
  action: String,             // FILE_UPLOAD, FILE_VIEW, FILE_DOWNLOAD, FILE_DELETE, etc.
  document: ObjectId,         // Reference to Document (optional)
  details: Object,            // Metadata (e.g. fileName, fileSize, recipient)
  ipAddress: String,          // Client IP
  userAgent: String,          // Client browser header
  createdAt: Date             // Timestamp
}
```

---

## API Endpoints Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new account (`name`, `username`, `email`, `password`)
- `POST /api/auth/login` — Sign in and receive JWT token
- `GET  /api/auth/me` — Retrieve authenticated user profile and storage stats
- `GET  /api/auth/users?q=` — Search registered users by email for file sharing

### Documents (`/api/documents`)
- `POST   /api/documents/upload` — Upload a document (`multipart/form-data`, checks 10GB quota)
- `GET    /api/documents` — List user documents (supports `?category=` and `?search=`)
- `GET    /api/documents/stats` — Retrieve storage usage and category distribution
- `GET    /api/documents/:id` — Get document details
- `GET    /api/documents/:id/view` — Stream document inline for browser preview
- `GET    /api/documents/:id/download` — Download physical document
- `DELETE /api/documents/:id` — Delete document from disk and decrement used storage

### Sharing (`/api/share`)
- `POST   /api/share/:id/user` — Share document with another registered user
- `DELETE /api/share/:id/user/:targetUserId` — Revoke user access
- `GET    /api/share/shared-with-me` — Retrieve list of documents shared with the current user
- `POST   /api/share/:id/link` — Generate or update public shareable link
- `DELETE /api/share/:id/link` — Disable public shareable link
- `GET    /api/share/link/:token` — Retrieve document info by share link token
- `GET    /api/share/link/:token/view` — Stream shared document inline
- `GET    /api/share/link/:token/download` — Download shared document

### Activity Audit (`/api/activities`)
- `GET /api/activities?limit=50` — Retrieve user audit log entries

---

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (Local Community Server or MongoDB Atlas cluster)

### 1. Backend Configuration
1. Navigate to the backend directory:
   ```bash
   cd backend
   npm install
   ```
2. Configure `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/secure_docs
   JWT_SECRET=your_jwt_secret_key_here
   STORAGE_LIMIT_BYTES=10737418240
   ```
3. Start the backend:
   ```bash
   npm start
   ```
   *(Server starts on `http://localhost:5000`)*

### 2. Frontend Configuration
1. In a separate terminal, navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your web browser.
