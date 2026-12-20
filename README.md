# CampusDrive – Multi-Tenant Cloud File Vault

CampusDrive is a cloud-based file management platform designed for college clubs, departments, and student teams. It allows users to organize, upload, share, and manage files through separate workspaces.

The platform supports file versioning, temporary share links, storage quota tracking, and activity logs.

## 🚀 Live Demo

- **Frontend:** https://campus-drive-gamma.vercel.app/
- **Backend:** https://campusdrive-backend-qhbo.onrender.com
- **GitHub:** https://github.com/ShubhamSaini-0821/CampusDrive

## Problem Statement

College clubs and departments often manage files through scattered storage systems. This creates problems such as:

- Difficulty organizing files between teams.
- Lack of proper file version management.
- Uncontrolled storage usage.
- Sharing files through links without expiry.
- Difficulty tracking file-related activities.

CampusDrive addresses these challenges through a centralized cloud file vault with workspace-based organization.

## Key Features

- User registration and workspace creation.
- Separate workspaces for clubs and departments.
- Invite-code-based workspace joining.
- Cloud file storage.
- PDF, PNG, JPG, and DOCX file support.
- 15 MB storage quota per tenant.
- Temporary sharing links with 10-minute expiry.
- Automatic file version creation.
- Version restoration.
- Automatic retention of the latest three versions.
- Activity logs.
- Storage quota recovery after deletion.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Supabase PostgreSQL |
| Cloud Storage | Supabase Storage |
| API Communication | Axios |
| Version Control | Git and GitHub |

## Cloud Services Used in Each Layer

CampusDrive follows a cloud-based architecture in which different services handle different application responsibilities.

| Application Layer | Cloud Service | Purpose |
|---|---|---|
| Frontend Hosting | **Vercel** | Hosts and serves the React frontend. |
| Backend Hosting | **Render** | Runs the Node.js and Express API server. |
| Database | **Supabase PostgreSQL** | Stores users, tenants, memberships, file metadata, versions, and activity logs. |
| Object Storage | **Supabase Storage** | Stores actual uploaded files and their versions. |
| Source Code Hosting | **GitHub** | Stores project source code and version history. |

### Why These Cloud Services?

- **Vercel:** Provides frontend deployment and hosting.
- **Render:** Provides a cloud environment for running backend APIs.
- **Supabase:** Provides managed PostgreSQL database and cloud object storage.
- **GitHub:** Provides source-code management and collaboration.

The project uses the available free-tier services for its hackathon deployment. Actual limits depend on provider policies.

## System Architecture

```text
              USER
                |
                v
       React + Vite Frontend
             Vercel
                |
             REST API
                |
                v
       Node.js + Express
              Render
                |
          +-----+-----+
          |           |
          v           v
   Supabase         Supabase
   PostgreSQL       Storage
   Database         Object Storage
          |           |
          v           v
   Metadata,       Actual Files
   Tenants,        and Versions
   Versions,
   Activity Logs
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

The application uses six PostgreSQL tables:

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
- Supabase project
- Vercel account
- Render account

### 1. Clone Repository

```bash
git clone https://github.com/ShubhamSaini-0821/CampusDrive.git
cd CampusDrive
```

### 2. Backend Setup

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

### 3. Frontend Setup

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

### 4. Supabase Configuration

Create a Supabase project and configure:

- PostgreSQL database tables.
- A private Storage bucket named `campusdrive-files`.
- Storage permissions for the backend service.

Never expose the service-role key in frontend code or GitHub.

## Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase PostgreSQL |
| File Storage | Supabase Storage |
| Source Code | GitHub |

## Future Enhancements

- Secure authentication using verified access tokens.
- Database Row Level Security.
- Workspace member management dashboard.
- File preview functionality.
- Advanced search and filtering.
- File deduplication using content hashes.
- Usage analytics and visual charts.
- Improved scalability through load balancing and optimized storage operations.

## Scalability

The architecture separates frontend, backend, database, and object storage so each layer can be scaled independently.

For approximately 800 users, further improvements would be required:

- Backend horizontal scaling.
- Database connection pooling and query optimization.
- Caching frequently accessed metadata.
- Background processing for file operations.
- Monitoring, rate limiting, and load testing.

The current hackathon deployment has not been load-tested for 800 concurrent users.

## AI Declaration

AI tools, including ChatGPT and Claude, were used as development assistants for guidance, debugging, code suggestions, and documentation.

The project was integrated, tested, and deployed by the project developer.

## Project Declaration

This project was developed as a hackathon prototype to demonstrate a multi-tenant cloud-based file management system.

All implementation and testing claims refer to the current project version and its demonstrated functionality.