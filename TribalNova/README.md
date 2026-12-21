# TribalNova

TribalNova is a village information and services portal. The project contains a React/Vite frontend and an Express/MongoDB API. It supports Citizens, Village Secretaries, Village Admins, and District Admins.

## What you need

- Node.js 20.19 or later (Node 22 LTS is a good choice)
- npm 10 or later
- MongoDB Community Server running locally, or a MongoDB Atlas database
- A terminal (PowerShell commands are shown below; macOS/Linux users can use equivalent `cp` commands)

## Run it locally

1. Open a terminal in the `TribalNova` folder inside the repository (`cd TribalNova`). Install dependencies:

   ```powershell
   npm run install:all
   ```

2. Copy the example environment files:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   Copy-Item frontend/.env.example frontend/.env
   ```

3. Start MongoDB locally, or put your Atlas connection string in `backend/.env` as `MONGODB_URI`. For Atlas, create a database user and allow the backend host's IP in Network Access. Keep the database password URL-encoded if it contains characters such as `@`, `:`, `/`, or `#`.

4. Edit `backend/.env`. Set a private random `JWT_SECRET` of at least 32 characters. For PowerShell, generate one with:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
   ```

   Paste the output into `JWT_SECRET`. Keep all backend secrets in `backend/.env`; variables prefixed with `VITE_` are embedded in public frontend code and must never contain secrets.

5. Leave the local URLs in the examples for local development:

   ```dotenv
   # backend/.env
   PORT=5000
   CLIENT_URL=http://localhost:5173
   FRONTEND_URL=http://localhost:5173
   JWT_EXPIRES_IN=1d

   # frontend/.env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

6. Start both applications from the `TribalNova` folder (not the repository root, which has no `package.json`):

   ```powershell
   npm run dev
   ```

   Open <http://localhost:5173>. The API health endpoint is <http://localhost:5000/api/health>.

7. Optional sample data: in `backend/.env`, set `SEED_PASSWORD` to a private password at least 12 characters long, then run `npm run seed --prefix backend`. This adds clearly marked synthetic records and sample accounts (`citizen@gramagpt.test`, `secretary@gramagpt.test`, `village.admin@gramagpt.test`, and `district.admin@gramagpt.test`). The password is the value you set in `SEED_PASSWORD`. Never enable sample seeding on a production database.

## Useful commands

Run these from the `TribalNova` folder:

```powershell
npm run dev
npm run build
npm test --prefix backend
npm run seed --prefix backend
```

The frontend build is written to `frontend/dist`. The backend test suite uses Jest and Supertest. Tests mock the database and complaint handlers and do not need MongoDB running; they verify authentication, request validation, sanitization, and role gates, while database persistence and UI workflows remain part of the manual checklist.

## Modules

- Authentication, account registration, password reset, profile, and settings
- Dashboard, village information, government services, schemes, and agriculture information
- Complaints, emergency contacts, announcements, events, development projects, and facilities
- Health, education, community forum, notifications, and the AI assistant
- Role-protected admin dashboard with citizen, complaint, village, scheme, announcement, project, user, permission, and statistics views

Roles are enforced by backend middleware. The UI hides actions a role cannot use, but the API remains the authority for access decisions.

## Manual test checklist

Use a clean test database first. Create one account for each role or run the optional sample seed. Keep one browser session per role so account state does not get mixed. For each record-writing check, verify the changed value after refresh and verify that another village cannot see or change village-scoped data.

### Test every module as each role

| Module | Citizen | Village Secretary | Village Admin | District Admin |
| --- | --- | --- | --- | --- |
| Register and login | Register; confirm role defaults to Citizen; sign in/out | Sign in/out | Sign in/out | Sign in/out |
| Dashboard | Check village cards and counts | Check assigned-village totals | Check assigned-village totals | Check platform-wide totals |
| Village information | Read the active village | Read assigned village | Edit own village and verify after refresh | Browse villages and edit more than one |
| Government services | Search and open an item | Search; create, edit, and archive assigned-village content | Create, edit, archive village content | Create/edit scoped content across villages |
| Schemes | Search, filter, open source, favorite/unfavorite | Read published schemes; confirm management is unavailable | Create, edit, archive a village scheme | Create, edit, archive global and village schemes |
| Complaints | Submit with and without an image; search/filter/page own tickets | View assigned village, assign staff, update status, resolve | Same; verify another village is denied | Filter across villages, assign, update, resolve |
| Emergency | Open emergency information and call links | Same | Same | Same |
| Announcements | Read published announcements | Draft, publish, edit, archive village announcements | Draft, publish, edit, archive village announcements | Manage announcements for selected villages |
| Events | Search and open upcoming events | Create, update, and cancel assigned-village events | Create, update, and cancel village events | Manage events for selected villages |
| Projects | Search and view progress | Create, update status, add progress, archive assigned-village projects | Create, update status, add progress, archive village projects | Manage projects across villages |
| Facilities | Search and read facilities | Create, edit, archive assigned-village facilities | Create, edit, archive village facilities | Manage scoped facilities across villages |
| Agriculture | Search seasonal crop information | Same | Same | Same |
| Health | Read health resources | Same | Same | Same |
| Education | Read education resources | Same | Same | Same |
| Community forum | Post, edit own post, report content; check moderation rules | Participate and confirm staff access does not bypass moderation | Participate and confirm staff access does not bypass moderation | Participate and confirm staff access does not bypass moderation |
| AI assistant | Ask a general and a scheme question | Ask a question in assigned village context | Ask a question in assigned village context | Ask a question and check platform scope |
| Notifications | Mark a notification read; open its target | Same | Same | Same |
| Profile and settings | Update profile, language, theme, text size, and password | Same | Same | Same |
| Admin dashboard | Directly open `/admin`; expect access denied | View overview, citizens and complaints; confirm village/user editing tabs are absent | Manage citizens, village info, schemes, announcements, projects and complaints; confirm user permissions are absent | Manage all admin sections, users, roles and village assignments; inspect charts |

### Cross-role and abuse checks

- Try an admin-only endpoint with no token and with a Citizen token; expect `401` and `403` respectively.
- Try to access or edit a different village's citizen, complaint, content, and village records as village staff; access should be denied or scoped to the assigned village.
- Confirm a Village Secretary cannot deactivate citizens, manage schemes, or edit village information. Confirm a Village Admin cannot manage account roles. Confirm only District Admin can manage users and permissions.
- Submit a password shorter than 12 characters, an invalid email/phone, an invalid status, a Mongo operator key such as `$where`, and a malformed object ID; requests should fail safely.
- Test expired and logged-out tokens; expect authentication to be rejected. Confirm a password change invalidates the old token.
- Upload a valid JPEG, PNG, and WebP under 5 MB. Try a file with a mismatched extension/MIME, invalid image bytes, and a file over 5 MB; invalid uploads should fail and valid images should be resized/re-encoded as WebP.
- Check API CORS and Socket.IO from each configured frontend origin. An origin not listed in `CLIENT_URL` or `FRONTEND_URL` should not receive credentialed access.
- Request a page beyond the last page, an empty search result, and each status filter. Pagination should remain usable and counts should match the query.
- Open deep links such as `/complaints` and `/admin` directly and refresh; the frontend host must serve the SPA entry point.

## Security and hardening notes

- Helmet sets standard HTTP security headers. `x-powered-by` is disabled.
- API requests are rate limited (100 per 15 minutes); login, registration, and password-reset endpoints have a stricter 10-per-15-minute limit.
- `express-mongo-sanitize` removes Mongo operator and dotted keys from request data before route handlers.
- REST and Socket.IO CORS both use the origins in `CLIENT_URL` and `FRONTEND_URL`. `CLIENT_URL` accepts a comma-separated list; keep `FRONTEND_URL` to one primary origin for password reset links.
- Passwords require 12–128 characters and are hashed with bcrypt. Access JWTs expire after one day by default (`JWT_EXPIRES_IN` can override this); token versions revoke sessions after logout, password changes, or account deactivation. Password-reset tokens are stored hashed and expire after one hour.
- React renders user content as escaped text; the app has no `dangerouslySetInnerHTML` usage. Keep it that way unless rich HTML is passed through a vetted sanitizer.
- Complaint uploads accept one JPEG, PNG, or WebP up to 5 MB. The server checks the file signature, decodes the image, limits pixel dimensions, strips metadata by re-encoding to WebP, resizes to at most 1600×1600, and generates a random filename.
- Uploaded complaint images are served from public `/uploads` URLs. Do not upload identity documents or other sensitive images; use authenticated or signed object-storage URLs if attachments need private access.
- Mongoose schemas define query indexes for common village, role, status, date, and user filters. Page limits are capped by the API.
- Frontend pages are loaded on demand through React lazy imports. Only public runtime settings use `VITE_` variables.
- For deployment behind a trusted reverse proxy, set `TRUST_PROXY=1` (or the exact trusted proxy hop count). Do not set it blindly when the app is directly internet-facing.

### Review limitations before production

- Complaint images are stored on local disk. Configure a persistent volume using `UPLOADS_DIR` on Render/Railway or use durable object storage before running multiple instances; ephemeral filesystems can lose uploads on redeploy/restart.
- The sample seed creates a District Admin for local testing. Production should bootstrap its first District Admin through a controlled, audited process and must not run the sample seed.
- The API currently allows HTTP requests from configured origins; serve both frontend and backend over HTTPS in production.
- Run `npm audit` in `backend` and `frontend` before release and review dependency advisories. Keep Node and dependencies patched.
- The Phase 10 audit found no advisories in backend or frontend production dependencies after upgrading Sharp and i18next. The backend development dependency tree still reports moderate advisories in Jest's transitive glob/test tooling; the runtime-only audit is clean. Recheck the full audit before releases and update the test toolchain when compatible fixes are available.
- Current rate limits use the default in-process store. If running multiple backend instances, configure a shared rate-limit store so the per-client limits apply across replicas.

## Deployment

The frontend is a static Vite application. The API is a long-running Express server and Socket.IO endpoint. Deploy them as separate services and use the public HTTPS URLs in each other's environment variables.

### 1. Create a MongoDB Atlas database

1. Create an Atlas project and cluster, then create a database user with a strong unique password.
2. In Network Access, allow connections from the backend host. For Render/Railway deployments with dynamic egress IPs, follow the host's current outbound-IP guidance; a temporary `0.0.0.0/0` rule is broader and should only be used with a strong database user and TLS.
3. Copy the Atlas driver connection string. Replace the username, password, and database name; URL-encode reserved password characters.
4. Store it as `MONGODB_URI` in the backend service settings. Do not put it in the frontend environment.

### 2. Deploy the backend on Render

Create a **Web Service** from the repository and set the root directory to `TribalNova/backend`. Use:

- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

Add these service environment variables:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Atlas connection string |
| `JWT_SECRET` | Private random value, at least 32 characters |
| `JWT_EXPIRES_IN` | `1d` or shorter |
| `CLIENT_URL` | Frontend origin(s), e.g. `https://your-app.vercel.app`; comma-separate preview/production origins if needed |
| `FRONTEND_URL` | One primary frontend origin for password-reset links, e.g. `https://your-app.vercel.app` |
| `TRUST_PROXY` | `1` when using the platform proxy |
| `UPLOADS_DIR` | `/var/data/uploads` when a persistent disk is mounted there |
| `GEMINI_API_KEY` | Optional; required for configured Gemini features |
| `DATA_GOV_IN_API_KEY` | Optional; required only for supported data.gov.in lookups |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_SECURE`, `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` | SMTP credentials; needed for password-reset emails |

If using a Render persistent disk, mount it at `/var/data` and set `UPLOADS_DIR=/var/data/uploads`. Without persistent storage, complaint attachments may disappear after a deploy or restart. Render's root directory, build/start commands, environment variables, and HTTP health check are configured in its service settings. See [Render deployment](https://render.com/docs/your-first-deploy), [Render environment variables](https://render.com/docs/configure-environment-variables), and [Render health checks](https://render.com/docs/health-checks).

### 3. Deploy the backend on Railway (alternative)

Create a Railway service from the same repository, set its root directory to `/TribalNova/backend`, and set the start command to `npm start` if auto-detection does not choose it. Add the same backend environment variables listed above. Generate a public domain for the API. For durable complaint uploads, attach a Railway volume mounted at `/data` and set `UPLOADS_DIR=/data/uploads`. Set a health check path to `/api/health` in the service settings. Railway supports per-service root directories for monorepos; see [Railway monorepo deployments](https://docs.railway.com/deployments/monorepo) and [start commands](https://docs.railway.com/deployments/start-command).

### 4. Deploy the frontend on Vercel

Import the repository and set the project root directory to `TribalNova/frontend`. Use build command `npm run build` and output directory `dist`. Set these build environment variables for Production and Preview as appropriate:

```dotenv
VITE_API_URL=https://your-backend.example.com/api
VITE_SOCKET_URL=https://your-backend.example.com
```

`VITE_SOCKET_URL` is the backend origin without `/api`. Redeploy after changing Vite variables because they are embedded at build time. Add the Vercel deployment origin to backend `CLIENT_URL` (and keep one primary origin in `FRONTEND_URL` for reset links); include your custom production domain in `CLIENT_URL` too. The project includes `frontend/vercel.json` rewrites for React Router deep links. See [Vercel's Vite guide](https://vercel.com/docs/frameworks/frontend/vite) and [environment variable guide](https://vercel.com/docs/environment-variables).

### 5. Deploy the frontend on Netlify (alternative)

Create a site from the repository with base directory `TribalNova/frontend`, build command `npm run build`, and publish directory `dist`. Set `VITE_API_URL` and `VITE_SOCKET_URL` as above, then redeploy. The repository includes `frontend/public/_redirects` so React Router deep links serve the SPA entry point. Add the final Netlify site origin to backend `CLIENT_URL`; keep `FRONTEND_URL` as one primary reset-link origin. See [Netlify's Vite deployment guide](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/).

### CORS and Socket.IO deployment checklist

1. Use exact origins with the scheme and hostname, with no path: `https://your-site.example`.
2. Set allowed frontend origins in backend `CLIENT_URL` (comma-separated list supported). Keep `FRONTEND_URL` set to one primary site origin because password-reset links use it. The backend uses the configured origins for both REST and Socket.IO CORS.
3. Set `VITE_API_URL` to the backend URL ending in `/api` and `VITE_SOCKET_URL` to the same backend origin without `/api`.
4. Redeploy the frontend after changing Vite variables and restart/redeploy the backend after changing CORS settings.
5. Confirm the browser Network panel shows successful API preflight requests and a connected Socket.IO session. Do not use `*` for credentialed production CORS.

## Common errors and fixes

| Error | Likely fix |
| --- | --- |
| `Missing required environment variables: MONGODB_URI, JWT_SECRET` | Copy `backend/.env.example` to `backend/.env`, set both values, and restart the backend. |
| `Set JWT_SECRET to a private random value at least 32 characters long` | Replace the placeholder with a unique random secret of 32+ characters. Do not reuse the example value. |
| Mongo server selection timeout / `ECONNREFUSED` | Start local MongoDB or check the Atlas URI, DB user/password, network allowlist, DNS, and URL-encoding. |
| Browser says CORS blocked | Add the deployed frontend origin to backend `CLIENT_URL` (and set the primary reset-link origin in `FRONTEND_URL`), then redeploy backend. |
| API works but Socket.IO stays disconnected | Set `VITE_SOCKET_URL` to the backend origin without `/api`; allow the frontend origin in `CLIENT_URL` or `FRONTEND_URL`; redeploy both services. |
| Login returns 401 | Check email/password, account status, and that the frontend points at the intended API/database. A password reset is needed if credentials are lost. |
| Forgot-password reports SMTP unavailable | Configure all `MAIL_*` variables. The endpoint intentionally does not disclose whether an email exists. |
| AI assistant says provider is unavailable | Add a valid `GEMINI_API_KEY` to backend settings and restart. Core portal pages do not require it. |
| Complaint image upload fails | Use JPEG/PNG/WebP, keep the file under 5 MB, verify that it is a real decodable image, and ensure `UPLOADS_DIR` is writable and persistent in production. |
| Direct refresh on `/admin` or another route returns 404 | Configure the host's SPA fallback. Netlify uses the included `_redirects`; configure a Vercel rewrite to `/` if the host does not provide the fallback automatically. |
| Backend service starts locally but deploy health check fails | Confirm the host uses the backend root directory, `npm start`, the platform-provided `PORT`, and `/api/health`; inspect startup logs for missing environment values. |
| Rate limiting occurs behind Render/Railway | Set `TRUST_PROXY` to the exact trusted proxy hop count (usually `1` for a single platform proxy), then restart. Do not trust arbitrary forwarded headers from untrusted clients. |
| `npm test` cannot run | Install backend dependencies with `npm install --prefix backend`; use Node 20.19+ and run `npm test --prefix backend`. |
| Admin tab is missing | Sign in with the right role. User/permission management appears only for District Admin; other admin sections depend on Village Admin or staff role. |

