# CampusDrive# CampusDrive – Multi-Tenant Cloud File Vault

CampusDrive is a cloud-based file management platform designed for college clubs, departments, and student teams. It allows users to securely organize, upload, share, and manage files through separate workspaces.

The platform supports file versioning, temporary share links, storage quota tracking, and activity logs.

## 🚀 Live Demo

- **Frontend:** https://campus-drive-gamma.vercel.app/
- **Backend:** https://campusdrive-backend-qhbo.onrender.com
- **GitHub Repository:** https://github.com/ShubhamSaini-0821/CampusDrive

## Problem Statement

College clubs and departments often manage files through scattered storage systems. This creates problems such as:

- Difficulty organizing files between teams.
- Lack of proper file version management.
- Uncontrolled storage usage.
- Sharing files through links without expiry.
- Difficulty tracking file-related activities.

CampusDrive addresses these challenges through a centralized cloud file vault with workspace-based organization.

## Key Features

- **User Registration:** Users can register and create workspaces.
- **Workspace Management:** Separate workspaces for different clubs and departments.
- **Invite Codes:** Members can join workspaces using invitation codes.
- **Cloud File Storage:** Files are stored in Supabase Storage.
- **File Type Validation:** Supports PDF, PNG, JPG, and DOCX files.
- **Storage Quota:** 15 MB storage limit per tenant.
- **Temporary Sharing:** Shareable download links expire after 10 minutes.
- **File Versioning:** Uploading a file with the same name creates a new version.
- **Version Restoration:** Users can restore previous file versions.
- **Automatic Version Cleanup:** Only the latest three versions are retained.
- **Activity Logs:** Records file-related actions.
- **Quota Recovery:** Deleting files frees their storage usage.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Supabase PostgreSQL |
| Cloud Storage | Supabase Storage |
| API Communication | Axios |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git and GitHub |

## System Architecture

```text
             USER
               |
               v
       React Frontend
          (Vercel)
               |
               | REST API
               v
       Node.js + Express
           (Render)
               |
          +----+----+
          |         |
          v         v
     Supabase    Supabase
     PostgreSQL  Storage
          |         |
          v         v
     Metadata    Actual Files
     and Logs     and Versions
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/register` | Register a user |
| POST | `/api/tenants` | Create a workspace |
| POST | `/api/tenants/join` | Join using invite code |
| POST | `/api/files` | Upload a file |
| GET | `/api/files` | List workspace files |
| DELETE | `/api/files/:id` | Delete a file |
| POST | `/api/files/:id/share` | Generate a share link |
| GET | `/s/:token` | Access shared file |
| GET | `/api/files/:id/versions` | View file versions |
| POST | `/api/files/:id/restore/:version` | Restore an older version |
| GET | `/api/tenants/:id/usage` | Check storage usage |
| GET | `/api/tenants/:id/activity` | View activity logs |
| GET | `/health` | Check backend health |

## Database Design

The application uses the following PostgreSQL tables:

1. **tenants:** Stores workspace information.
2. **memberships:** Stores user-workspace relationships and roles.
3. **files:** Stores file metadata.
4. **file_versions:** Stores version information and storage paths.
5. **share_links:** Stores temporary sharing tokens and expiry times.
6. **activity_logs:** Stores file-related activity records.

## Storage and Quota Management

- Each tenant has a maximum storage quota of 15 MB.
- Storage usage includes all retained file versions.
- Uploads are rejected when the quota would be exceeded.
- Deleting a file releases its associated storage usage.
- Older versions are removed automatically when more than three versions exist.

## Security and Access Control

CampusDrive includes workspace membership checks in its backend APIs and uses temporary signed download links for file sharing.

**Current implementation limitations:**
- The current frontend session restoration uses a user ID rather than verified login authentication.
- Client-supplied user IDs are not sufficient for production-grade identity verification.
- Database Row Level Security policies have not yet been implemented.
- The members-list API is not currently available.

These limitations should be addressed before production use.

## Installation and Setup

### Prerequisites

- Node.js and npm
- Git
- A Supabase project
- A Vercel account
- A Render account

### 1. Clone the repository

```bash
git clone https://github.com/ShubhamSaini-0821/CampusDrive.git
cd CampusDrive
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

Start the backend:

```bash
npm start
```

For development:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 4. Supabase Setup

Create a Supabase project and configure:

- PostgreSQL database tables.
- A private Storage bucket named `campusdrive-files`.
- Storage permissions for the backend service.

Keep all secret keys on the backend. Never expose the service-role key in frontend code or GitHub.

## Deployment

- Frontend is deployed using Vercel.
- Backend is deployed using Render.
- PostgreSQL and file storage are provided by Supabase.

The project uses the available free-tier services for its hackathon deployment. Actual limits and availability depend on each provider's current free-tier policies.

## Future Enhancements

- Secure authentication using verified access tokens.
- Database Row Level Security (RLS).
- Workspace member management dashboard.
- File preview functionality.
- Advanced search and filtering.
- File deduplication using content hashes.
- Usage analytics and visual charts.
- Improved scalability through load balancing and optimized storage operations.

## Scalability

The architecture separates the frontend, backend, database, and object storage so each layer can be scaled independently.

For a deployment supporting approximately 800 users, further work would be required, including:

- Backend horizontal scaling.
- Database connection pooling and query optimization.
- Caching frequently accessed metadata.
- Background processing for file operations.
- Monitoring, rate limiting, and load testing.

The current hackathon deployment is a prototype and has not been load-tested for 800 concurrent users.

## AI Declaration

AI tools, including ChatGPT and Claude, were used as development assistants for guidance, debugging, code suggestions, and documentation.

The project was integrated, tested, and deployed by the project developer.

## Project Declaration

This project was developed as a hackathon prototype to demonstrate a multi-tenant cloud-based file management system.

All implementation and testing claims in this document refer to the current project version and its demonstrated functionality.
