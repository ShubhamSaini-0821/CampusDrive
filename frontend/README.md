# CampusDrive Frontend

React + Vite + Tailwind CSS frontend for the existing CampusDrive backend.

## Run

```bash
npm install
cp .env.example .env     # set VITE_API_URL to your backend (default http://localhost:3000)
npm run dev              # http://localhost:5173
```

Your backend must allow CORS from `http://localhost:5173` (`app.use(cors())`).

## Known integration gaps (backend has no endpoint for these)

- **Login**: there is no login route, so passwords can't be verified. The Login tab resumes a session on this device using the user ID returned at registration. It is not secure authentication.
- **Direct download**: no download route exists. "Download" creates a share link (`POST /api/files/:id/share`) and opens `/s/:token`, so each download also logs a "shared" event.
- **Members list**: no endpoint, so Settings explains this instead of showing members.
- **Workspace name / invite code after joining**: shown only if the join response includes them.

## Response shapes

The API response fields aren't documented, so `src/utils/normalize.js` reads likely field names
(e.g. `name`/`file_name`, `size`/`file_size`, `created_at`, `version`/`version_number`) and the UI shows "—" for missing data.
If your backend uses different names, adjust that one file. Storage usage is assumed to be in **bytes**.
