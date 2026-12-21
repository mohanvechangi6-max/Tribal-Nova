# TribalNova backend API checks

From the `TribalNova` project folder, Start MongoDB, copy `backend/.env.example` to `backend/.env`, set a private random 32+ character `JWT_SECRET`, set `SEED_PASSWORD` to a local test password of at least 12 characters, and configure the SMTP variables if testing password recovery. Then, from the `TribalNova` project folder, run:

```powershell
Copy-Item backend\.env.example backend\.env
npm install --prefix backend
npm run seed --prefix backend
npm run dev --prefix backend
```

Password-reset checks additionally require working `MAIL_*` SMTP settings. Use a test account whose email you can access; the seeded `@gramagpt.test` accounts are synthetic and cannot receive email. The forgot-password response deliberately does not reveal account existence or confirm email delivery; inspect the server log and the mail test inbox.

The Postman collection is [GramaGPT.postman_collection.json](../postman/GramaGPT.postman_collection.json). Set its `seedPassword` variable to the same local-only value as `SEED_PASSWORD`. For the recovery requests, also set `recoveryEmail` to a mailbox you control and paste the 64-character reset token from that email into `resetToken`.

The stricter authentication-attempt limit applies to registration, sign-in, and password-recovery endpoints. Authenticated profile, password-change, and settings requests use the general API rate limit.

## PowerShell cURL checks

Use `curl.exe` explicitly in PowerShell because `curl` can be an alias. Run the following in a PowerShell session after the API is up:

```powershell
$base = "http://localhost:5000/api"
$seedPassword = Read-Host "Enter the local SEED_PASSWORD"
$citizenEmail = "citizen@gramagpt.test"
```

### Health

```powershell
curl.exe -i "$base/health"
```

### Public homepage data (no sign-in required)

The public landing page reads only active Alluri-district village records, published announcements for `everyone` that have an HTTPS source and a last-verified date, published scheme counts, active village-service counts, and crop notes with a cited HTTPS source. Sample announcements are excluded. Weather is requested through the cached Open-Meteo service only for a village with stored coordinates. Staff publishing a public announcement must record both its source URL and verification date before it appears on the public homepage.

```powershell
curl.exe -i "$base/public/home"
curl.exe -i "$base/public/villages/<active-village-id>/weather"
curl.exe -i "$base/public/villages/<active-village-id>/facilities"
```

Village weather and facility endpoints reject missing, invalid, or inactive village IDs. The homepage never substitutes guessed map coordinates or fabricated announcements when records are missing.

### Login, then get the authenticated profile

```powershell
$loginBody = @{ email = $citizenEmail; password = $seedPassword } | ConvertTo-Json -Compress
$login = curl.exe -s -X POST "$base/auth/login" -H "Content-Type: application/json" -d $loginBody | ConvertFrom-Json
$citizenToken = $login.data.token

curl.exe -i "$base/auth/me" -H "Authorization: Bearer $citizenToken"
```

### Update profile and preferences

The profile endpoint accepts `name`, `email`, `phone`, and `preferredLanguage`. Settings are stored separately and accept a preferred language plus theme, text size, and notification preferences:

```powershell
$profileBody = @{ name = "API Test Citizen Updated" } | ConvertTo-Json -Compress
curl.exe -i -X PATCH "$base/auth/me" -H "Authorization: Bearer $citizenToken" -H "Content-Type: application/json" -d $profileBody

$settingsBody = @{
  preferredLanguage = "te"
  settings = @{
    theme = "system"
    textSize = "normal"
    notificationPreferences = @{ inApp = $true; email = $true }
  }
} | ConvertTo-Json -Compress
curl.exe -i -X PATCH "$base/auth/me/settings" -H "Authorization: Bearer $citizenToken" -H "Content-Type: application/json" -d $settingsBody
```

Profile photos are uploaded as multipart form data in the `avatar` field. JPEG, PNG, and WebP files up to 5 MB are accepted; the server resizes and stores them as WebP. The returned user profile includes the public `avatarUrl`:

```powershell
curl.exe -i -X PATCH "$base/auth/me/avatar" -H "Authorization: Bearer $citizenToken" -F "avatar=@C:\Users\Public\Pictures\profile.jpg"
```

Changing the password revokes the current token. Run this after other authenticated checks, then sign in again:

```powershell
$passwordBody = @{
  currentPassword = $seedPassword
  newPassword = "Local-Updated-" + [guid]::NewGuid().ToString("N") + "Aa"
} | ConvertTo-Json -Compress
curl.exe -i -X PATCH "$base/auth/me/password" -H "Authorization: Bearer $citizenToken" -H "Content-Type: application/json" -d $passwordBody
```

### Register a new Citizen

```powershell
$unique = [guid]::NewGuid().ToString("N")
$registerBody = @{
  name = "API Test Citizen"
  email = "api.$unique@example.test"
  phone = "+91" + (Get-Random -Minimum 9000000000 -Maximum 9999999999)
  password = "Local-Test-" + $unique + "Aa"
  preferredLanguage = "te"
} | ConvertTo-Json -Compress

$registered = curl.exe -s -X POST "$base/auth/register" -H "Content-Type: application/json" -d $registerBody | ConvertFrom-Json
$registered.data.user
```

Registration always assigns the `Citizen` role; submitted role fields are not accepted as authority.

### Check role-based user listing

A Citizen is expected to receive `403 Forbidden`:

```powershell
curl.exe -i "$base/users" -H "Authorization: Bearer $citizenToken"
```

Sign in as the sample Village Secretary to list only users from the sample village:

```powershell
$secretaryBody = @{ email = "secretary@gramagpt.test"; password = $seedPassword } | ConvertTo-Json -Compress
$secretaryLogin = curl.exe -s -X POST "$base/auth/login" -H "Content-Type: application/json" -d $secretaryBody | ConvertFrom-Json
$secretaryToken = $secretaryLogin.data.token
curl.exe -i "$base/users" -H "Authorization: Bearer $secretaryToken"
```

Sign in as the sample District Admin to list users across villages:

```powershell
$districtBody = @{ email = "district.admin@gramagpt.test"; password = $seedPassword } | ConvertTo-Json -Compress
$districtLogin = curl.exe -s -X POST "$base/auth/login" -H "Content-Type: application/json" -d $districtBody | ConvertFrom-Json
$districtToken = $districtLogin.data.token
curl.exe -i "$base/users" -H "Authorization: Bearer $districtToken"
```

The sample Village Admin account is `village.admin@gramagpt.test`; it has the same local seed password and village-scoped access as the secretary.

### Forgot password and reset password

The API response intentionally does not reveal whether an email belongs to an account or whether delivery succeeded. When SMTP delivery fails, the backend logs the failure and clears the reset token. Check the backend log and mail-provider test inbox.

```powershell
$recoveryEmail = Read-Host "Enter the email of a test account whose inbox you can access"
$forgotBody = @{ email = $recoveryEmail } | ConvertTo-Json -Compress
curl.exe -i -X POST "$base/auth/forgot-password" -H "Content-Type: application/json" -d $forgotBody
```

Copy the `token` query parameter from the reset link in that mailbox, then run:

```powershell
$resetToken = Read-Host "Paste the 64-character reset token from the email"
$newPassword = Read-Host "Enter a new password of at least 12 characters"
$resetBody = @{ token = $resetToken; password = $newPassword } | ConvertTo-Json -Compress
curl.exe -i -X POST "$base/auth/reset-password" -H "Content-Type: application/json" -d $resetBody
```

### Logout

Logout increments the user's token version, revoking all previously issued JWTs for that account:

```powershell
curl.exe -i -X POST "$base/auth/logout" -H "Authorization: Bearer $citizenToken"
curl.exe -i "$base/auth/me" -H "Authorization: Bearer $citizenToken"
```

The final profile request should return `401 Unauthorized`.

## Implemented endpoints

| Method | Path | Access |
|---|---|---|
| `GET` | `/api/health` | Public |
| `POST` | `/api/auth/register` | Public; always creates a Citizen |
| `POST` | `/api/auth/login` | Public |
| `POST` | `/api/auth/logout` | Authenticated; revokes account JWTs |
| `GET` | `/api/auth/me` | Authenticated |
| `PATCH` | `/api/auth/me` | Authenticated; updates profile fields |
| `PATCH` | `/api/auth/me/avatar` | Authenticated; JPEG, PNG, or WebP up to 5 MB |
| `PATCH` | `/api/auth/me/password` | Authenticated; revokes tokens and requires sign-in again |
| `PATCH` | `/api/auth/me/settings` | Authenticated; updates language, appearance, and notification preferences |
| `POST` | `/api/auth/forgot-password` | Public; SMTP must be configured |
| `POST` | `/api/auth/reset-password` | Public; valid one-time token required |
| `GET` | `/api/users` | Village Secretary/Village Admin: own village; District Admin: all villages |
| `GET` | `/api/villages` | Authenticated; active village list, including stored map coordinates |
| `GET` | `/api/dashboard?villageId=...` | Authenticated; assigned village, or any active village for District Admin |
| `GET` | `/api/schemes` | Authenticated; published official schemes and village-visible schemes |
| `GET` | `/api/schemes/favorites` | Authenticated; current user's saved schemes |
| `POST` / `DELETE` | `/api/schemes/:schemeId/favorite` | Authenticated; save/remove a published scheme |
| `POST` / `PATCH` / `DELETE` | `/api/schemes` and `/api/schemes/:schemeId` | Village Admin (own village) or District Admin; delete archives |
| `GET` / `POST` | `/api/complaints` | Authenticated; list own complaints or village-scoped staff complaints; submit complaint |
| `GET` | `/api/complaints/:complaintId` | Complaint owner, assigned-village staff, or District Admin |
| `PATCH` | `/api/complaints/:complaintId/status` | Village Secretary/Admin (own village) or District Admin; note required |

## Phase 5 dashboard, schemes, and complaints

List active villages and choose an ID for dashboard and complaint requests. Population and household values come from the selected village record; `isSampleData` identifies seeded sample villages. Dashboard weather uses the backend Open-Meteo integration and caches successful weather results for 10 minutes per rounded coordinate pair. Weather failures are returned separately from database statistics.

```powershell
$villages = curl.exe -s "$base/villages" -H "Authorization: Bearer $citizenToken" | ConvertFrom-Json
$sampleVillageId = $villages.data.villages[0].id
curl.exe -i "$base/dashboard?villageId=$sampleVillageId" -H "Authorization: Bearer $citizenToken"
curl.exe -i "$base/schemes?search=agriculture&category=agriculture&page=1&limit=12" -H "Authorization: Bearer $citizenToken"
curl.exe -i "$base/schemes/favorites" -H "Authorization: Bearer $citizenToken"
```

Save and remove a published scheme using its MongoDB ID:

```powershell
$schemeId = Read-Host "Enter a published scheme ID from the previous response"
curl.exe -i -X POST "$base/schemes/$schemeId/favorite" -H "Authorization: Bearer $citizenToken"
curl.exe -i -X DELETE "$base/schemes/$schemeId/favorite" -H "Authorization: Bearer $citizenToken"
```

Scheme creation and editing are limited to Village Admins (their assigned village) and District Admins. Supply scheme information verified against an official HTTPS source; `officialSourceUrl` and `lastVerifiedAt` are required. Village Admin requests are scoped to their assigned village. A delete request archives the scheme rather than removing its record.

```powershell
$villageAdminBody = @{ email = "village.admin@gramagpt.test"; password = $seedPassword } | ConvertTo-Json -Compress
$villageAdminLogin = curl.exe -s -X POST "$base/auth/login" -H "Content-Type: application/json" -d $villageAdminBody | ConvertFrom-Json
$villageAdminToken = $villageAdminLogin.data.token

# Fill these fields only with information verified from the official source URL.
$verifiedSchemeBody = @{
  name = (Read-Host "Verified scheme name")
  summary = (Read-Host "Verified scheme summary")
  category = "agriculture"
  scope = "andhra-pradesh"
  officialSourceUrl = (Read-Host "Official HTTPS source URL")
  lastVerifiedAt = (Get-Date).ToUniversalTime().ToString("o")
} | ConvertTo-Json -Compress
curl.exe -i -X POST "$base/schemes" -H "Authorization: Bearer $villageAdminToken" -H "Content-Type: application/json" -d $verifiedSchemeBody
```

Submit an optional JPEG, PNG, or WebP attachment with a complaint. The server enforces one image and a maximum size of 5 MB, then checks the image signature as well as its declared type. Use a valid local image file for the optional `-F "image=@..."` field.

```powershell
$complaintTitle = Read-Host "Complaint title"
$complaintDescription = Read-Host "Describe the issue"
curl.exe -i -X POST "$base/complaints" `
  -H "Authorization: Bearer $citizenToken" `
  -F "title=$complaintTitle" `
  -F "description=$complaintDescription" `
  -F "category=roads" `
  -F "villageId=$sampleVillageId"

$imagePath = Read-Host "Absolute path to a valid JPEG, PNG, or WebP file"
curl.exe -i -X POST "$base/complaints" `
  -H "Authorization: Bearer $citizenToken" `
  -F "title=$complaintTitle" `
  -F "description=$complaintDescription" `
  -F "category=roads" `
  -F "villageId=$sampleVillageId" `
  -F "image=@$imagePath"
curl.exe -i "$base/complaints?page=1&limit=12" -H "Authorization: Bearer $citizenToken"
```

Complaint IDs are generated as `GM-YYYY-000001` using a database counter. Village Secretaries/Admins can list and update complaints in their assigned village; District Admins can manage complaints across villages. Citizens can list their own complaints and cannot update status. Every staff status update requires `statusNote`.

```powershell
$secretaryBody = @{ email = "secretary@gramagpt.test"; password = $seedPassword } | ConvertTo-Json -Compress
$secretaryLogin = curl.exe -s -X POST "$base/auth/login" -H "Content-Type: application/json" -d $secretaryBody | ConvertFrom-Json
$secretaryToken = $secretaryLogin.data.token
$complaintId = Read-Host "Enter the complaint MongoDB ID"
$statusBody = @{ status = "under_review"; statusNote = "Reviewed by village staff." } | ConvertTo-Json -Compress
curl.exe -i -X PATCH "$base/complaints/$complaintId/status" -H "Authorization: Bearer $secretaryToken" -H "Content-Type: application/json" -d $statusBody
```

## Phase 6 village, agriculture, emergency, and forum APIs

The content endpoints require authentication. Citizens can read published/active records; Village Secretaries and Village Admins can manage records for their assigned village; District Admins can choose a village. The supported content names are `services`, `announcements`, `events`, `projects`, `facilities`, and `crops`. Deletion archives or deactivates content where supported. Crop sources must include an HTTPS URL and a last-verified date.

| Method | Path | Access |
|---|---|---|
| `GET` | `/api/content/:resource` | Authenticated; public records for Citizens, authorized village scope for staff |
| `POST` / `PATCH` | `/api/content/:resource` and `/api/content/:resource/:itemId` | Village Secretary/Admin for own village; District Admin |
| `DELETE` | `/api/content/:resource/:itemId` | Same as content editing; archives/deactivates where supported |
| `GET` | `/api/agriculture/weather?villageId=...` | Authenticated; assigned village, or selected village for District Admin |
| `GET` | `/api/agriculture/market-prices` | Authenticated; requires `DATA_GOV_IN_API_KEY` for live data |
| `GET` | `/api/emergency?villageId=...` | Authenticated; national helplines plus database-backed local contacts |
| `GET` / `POST` | `/api/forum` | Authenticated; posts are village-scoped |
| `GET` / `PATCH` / `DELETE` | `/api/forum/:postId` | Authenticated; read visible posts, edit/delete own posts; moderators manage posts in scope |
| `POST` / `PATCH` / `DELETE` | `/api/forum/:postId/comments` and `/api/forum/:postId/comments/:commentId` | Authenticated; add comments to published posts; edit/delete own comments |
| `POST` / `DELETE` | `/api/forum/:postId/like` | Authenticated; add/remove the current user's like |
| `PATCH` | `/api/forum/:postId/moderation` | Village Secretary/Admin for own village; District Admin |

Use the seeded Village Admin and Citizen accounts from the earlier examples. Set a sample village ID and try the services and weather endpoints:

```powershell
$villageAdminBody = @{ email = "village.admin@gramagpt.test"; password = $seedPassword } | ConvertTo-Json -Compress
$villageAdminLogin = curl.exe -s -X POST "$base/auth/login" -H "Content-Type: application/json" -d $villageAdminBody | ConvertFrom-Json
$villageAdminToken = $villageAdminLogin.data.token

curl.exe -i "$base/content/services?villageId=$sampleVillageId" -H "Authorization: Bearer $citizenToken"
$serviceBody = @{
  villageId = $sampleVillageId
  name = "API test service"
  category = "general"
  description = "Temporary API test entry."
  isActive = $true
} | ConvertTo-Json -Compress
$service = curl.exe -s -X POST "$base/content/services" -H "Authorization: Bearer $villageAdminToken" -H "Content-Type: application/json" -d $serviceBody | ConvertFrom-Json
$serviceId = $service.data.item._id
curl.exe -i -X DELETE "$base/content/services/$serviceId" -H "Authorization: Bearer $villageAdminToken"

curl.exe -i "$base/agriculture/weather?villageId=$sampleVillageId" -H "Authorization: Bearer $citizenToken"
curl.exe -i "$base/emergency?villageId=$sampleVillageId" -H "Authorization: Bearer $citizenToken"
```

Announcements set their publication time when changed to `published` without a supplied time. Market prices are never seeded or fabricated. Configure `DATA_GOV_IN_API_KEY` in the backend environment to request current records from data.gov.in; without it or when that service is unavailable, the API reports an error and the agriculture page displays a friendly unavailable message. The adapter currently targets resource `9ef84268-d588-465a-a308-a864a43d0070` and maps the Agmarknet fields `state`, `district`, `market`, `commodity`, `variety`, `arrival_date`, `min_price`, `max_price`, and `modal_price`. Verify that resource and response schema against a live official response and a valid key before production use. Weather is requested from Open-Meteo through the backend.

Create a community post as a Citizen, then add a comment and like it. To test moderation, sign in with the scoped Village Secretary account and use a `moderationStatus` of `hidden`, `published`, or `removed`:

```powershell
$postBody = @{
  villageId = $sampleVillageId
  title = "API test discussion"
  body = "Temporary forum test post."
  category = "general"
} | ConvertTo-Json -Compress
$post = curl.exe -s -X POST "$base/forum" -H "Authorization: Bearer $citizenToken" -H "Content-Type: application/json" -d $postBody | ConvertFrom-Json
$postId = $post.data.post.id
$commentBody = @{ body = "Temporary test comment." } | ConvertTo-Json -Compress
$comment = curl.exe -s -X POST "$base/forum/$postId/comments" -H "Authorization: Bearer $citizenToken" -H "Content-Type: application/json" -d $commentBody | ConvertFrom-Json
curl.exe -i -X POST "$base/forum/$postId/like" -H "Authorization: Bearer $citizenToken"
curl.exe -i -X DELETE "$base/forum/$postId/like" -H "Authorization: Bearer $citizenToken"
curl.exe -i -X DELETE "$base/forum/$postId/comments/$($comment.data.post.comments[0].id)" -H "Authorization: Bearer $citizenToken"
curl.exe -i -X DELETE "$base/forum/$postId" -H "Authorization: Bearer $citizenToken"
```

Use test-only records for these requests. The seeded village and facilities are clearly marked as sample data; the dataset does not seed crop recommendations or market prices.

## Phase 7 GramaMitra AI

Set `GEMINI_API_KEY` in the backend environment. `GEMINI_MODEL` defaults to `gemini-4-hydrogen` and can be set to another supported model. Gemini is called only by the backend; the frontend never receives the key. Chat requests are limited to 12 messages per authenticated IP in 10 minutes. The assistant uses published global and assigned-village scheme records as keyword context, links official source URLs, avoids asserting eligibility, and advises users to verify uncertain details at their Mandal office. Medical responses are general awareness only and include doctor/emergency guidance.

| Method | Path | Access |
|---|---|---|
| `POST` | `/api/ai/chat` | Authenticated; Gemini key required; rate limited |
| `GET` | `/api/ai/sessions` | Authenticated; current user's recent conversations |
| `GET` | `/api/ai/sessions/:sessionId` | Authenticated; session owner only |
| `DELETE` | `/api/ai/sessions/:sessionId` | Authenticated; deletes the owner's conversation |

```powershell
$chatBody = @{ message = "పీఎం కిసాన్ పథకం గురించి అధికారిక సమాచారం ఎక్కడ చూడాలి?"; language = "te" } | ConvertTo-Json -Compress
$chat = curl.exe -s -X POST "$base/ai/chat" -H "Authorization: Bearer $citizenToken" -H "Content-Type: application/json" -d $chatBody | ConvertFrom-Json
$chatSessionId = $chat.data.session.id

$followUpBody = @{ message = "అర్హతను ఎలా నిర్ధారించాలి?"; language = "te"; sessionId = $chatSessionId } | ConvertTo-Json -Compress
curl.exe -i -X POST "$base/ai/chat" -H "Authorization: Bearer $citizenToken" -H "Content-Type: application/json" -d $followUpBody
curl.exe -i "$base/ai/sessions" -H "Authorization: Bearer $citizenToken"
curl.exe -i "$base/ai/sessions/$chatSessionId" -H "Authorization: Bearer $citizenToken"
curl.exe -i -X DELETE "$base/ai/sessions/$chatSessionId" -H "Authorization: Bearer $citizenToken"
```

Without `GEMINI_API_KEY`, `/api/ai/chat` returns an explicit unavailable response and does not save a partial conversation. Voice input/output uses browser Web Speech APIs in the frontend; typed chat remains available when voice APIs are unsupported.

## Phase 8 Real-time updates and notifications

The browser connects to the Socket.IO server with the access token returned by login or registration:

```js
const socket = io("http://localhost:5000", { auth: { token } });
socket.emit("village:join", { villageId }, (result) => {
  if (!result.success) console.error(result.message);
});
```

Sockets are authenticated against the current user record and token version. The server assigns `user:<userId>` and, when available, `village:<villageId>` rooms. An unassigned user or District Admin can request an active village room for the dashboard; the server verifies this request, and users assigned to a village cannot join a different village. Logout, password change, and password reset disconnect that user's active sockets.

| Event | Recipient | When sent |
|---|---|---|
| `complaint:statusChanged` | Complaint owner | After the complaint status and history are saved |
| `announcement:new` | Audience-eligible users | After a new announcement is published |
| `forum:postCreated` | Village room | After a forum post is saved |
| `forum:commentCreated` | Village room | After a comment is saved |
| `notification:new` | Notification recipient | After its notification record is saved |
| `notification:updated` | Notification recipient | After a notification is marked read |
| `notification:readAll` | User room | After unread notifications are marked read |
| `dashboard:countersUpdated` | Village room | After complaint, announcement, event, or scheme writes; values are re-counted from MongoDB |
| `location:snapshot` | Authenticated map subscriber | Current in-memory device locations after `location:subscribe` |
| `location:update` | Authenticated map subscribers | After an eligible staff device shares a validated position |
| `location:stopped` | Authenticated map subscribers | When a tracker stops, disconnects, or its update expires |

Notifications are user-owned records. The API only returns or updates records belonging to the authenticated user:

| Method | Path | Access |
|---|---|---|
| `GET` | `/api/notifications` | Authenticated; recent notifications and unread count |
| `PATCH` | `/api/notifications/:notificationId/read` | Authenticated; own notification only |
| `PATCH` | `/api/notifications/read-all` | Authenticated; marks own unread notifications as read |

```powershell
curl.exe -i "$base/notifications" -H "Authorization: Bearer $citizenToken"
curl.exe -i -X PATCH "$base/notifications/$notificationId/read" -H "Authorization: Bearer $citizenToken"
curl.exe -i -X PATCH "$base/notifications/read-all" -H "Authorization: Bearer $citizenToken"
```

The frontend opens the authenticated socket after login and closes it on logout. The notification bell loads its initial state from the API, then handles live notification, announcement, and forum events. The dashboard applies counter updates only for its selected village, and the complaint tracking list applies status changes sent to its owner.

The public Alluri map connects to live tracking only for authenticated users. Any signed-in user can subscribe with `location:subscribe` and receive a `location:snapshot`; only Village Secretaries, Village Admins, and District Admins can send `location:share`. The tracker must explicitly press **Start sharing** and grant browser geolocation permission. A `location:share` payload contains `latitude`, `longitude`, `accuracy`, `deviceType` (`field_staff` or `village_vehicle`), and a `label` (required for vehicles). The server validates coordinates and rate-limits updates. Positions stay in server memory only, expire after 45 seconds without an update, and are removed when the tracker stops or disconnects; no location history is written to MongoDB.

## Phase 9 Admin dashboard

The admin UI is available to Village Secretaries, Village Admins, and District Admins. The backend enforces role permissions and village scope on every request; hiding a UI control is not used as authorization. Village Secretaries can review citizens, complaints, announcements, and projects. Village Admins additionally manage citizen activation, village details, and schemes. District Admins can choose a village scope and manage users and role assignments across villages. Only District Admins can call the user-management endpoints.

All list endpoints accept `page` (1-based), `limit` (maximum 50), and `search` (up to 100 characters), where supported. `status` filters are `active`/`inactive` for citizens, users, and villages; resource-specific status values apply to complaints, schemes, and projects. District Admin `villageId` filters allow narrowing the list or statistics to one village; village staff are always restricted to their assigned village.

| Method | Path | Access |
|---|---|---|
| `GET` | `/api/admin/statistics?villageId=...` | Secretary, Village Admin, District Admin; scoped to assigned village or selected District Admin scope |
| `GET` | `/api/admin/citizens` | Secretary, Village Admin, District Admin; read-only citizen list for Secretary |
| `PATCH` | `/api/admin/citizens/:userId/status` | Village Admin for own village; District Admin |
| `GET` | `/api/admin/assignees?villageId=...` | Secretary, Village Admin, District Admin; active Secretary/Admin staff for the selected scope |
| `GET` | `/api/admin/villages` | Secretary, Village Admin, District Admin; village-scoped list |
| `PATCH` | `/api/admin/villages/:villageId` | Village Admin for own village; District Admin |
| `GET` | `/api/admin/users` | District Admin only |
| `PATCH` | `/api/admin/users/:userId` | District Admin only; role, active state, and village assignment |
| `PATCH` | `/api/complaints/:complaintId/assignment` | Secretary, Village Admin, District Admin; assignee must be active staff in the complaint's village |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/schemes` and `/api/schemes/:schemeId` | Village Admin for own village; District Admin; deletes archive |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/content/announcements` and `/api/content/projects` | Secretary, Village Admin, District Admin; own village for village staff |

Try read and write operations using the role tokens from the earlier sections. Replace the sample IDs with records returned by the list calls. `DELETE` on scheme and content records archives or deactivates them; it does not necessarily remove them from the database.

```powershell
# Data-backed overview and paginated citizens
curl.exe -i "$base/admin/statistics" -H "Authorization: Bearer $secretaryToken"
curl.exe -i "$base/admin/citizens?page=1&limit=10&search=ram&status=active" -H "Authorization: Bearer $secretaryToken"

# Complaint assignment and status management (use a complaint from this village)
$complaintMongoId = Read-Host "Enter the complaint MongoDB ID"
$staffMongoId = Read-Host "Enter an active secretary/admin user ID from this village"
$assignmentBody = @{ assignedTo = $staffMongoId } | ConvertTo-Json -Compress
curl.exe -i -X PATCH "$base/complaints/$complaintMongoId/assignment" -H "Authorization: Bearer $secretaryToken" -H "Content-Type: application/json" -d $assignmentBody

# Village Admin can update village information and citizen activation; Secretary receives 403 for these writes
$villageAdminToken = $villageAdminLogin.data.token
$villageBody = @{ description = "Verified local description" } | ConvertTo-Json -Compress
curl.exe -i -X PATCH "$base/admin/villages/$sampleVillageId" -H "Authorization: Bearer $villageAdminToken" -H "Content-Type: application/json" -d $villageBody
$citizenMongoId = Read-Host "Enter the citizen MongoDB ID"
$citizenStatusBody = @{ isActive = $false } | ConvertTo-Json -Compress
curl.exe -i -X PATCH "$base/admin/citizens/$citizenMongoId/status" -H "Authorization: Bearer $villageAdminToken" -H "Content-Type: application/json" -d $citizenStatusBody

# District Admin only: list users and update a user's role/village
$districtToken = $districtLogin.data.token
curl.exe -i "$base/admin/users?page=1&limit=10&role=Citizen&status=active" -H "Authorization: Bearer $districtToken"
$userMongoId = Read-Host "Enter a user MongoDB ID other than the signed-in District Admin"
$userUpdateBody = @{ roles = @("Village Secretary"); villageId = $sampleVillageId } | ConvertTo-Json -Compress
curl.exe -i -X PATCH "$base/admin/users/$userMongoId" -H "Authorization: Bearer $districtToken" -H "Content-Type: application/json" -d $userUpdateBody
```

District Admin updates cannot modify the signed-in admin's own role/access or demote the last active District Admin. A Village Admin cannot manage records in another village, and complaint assignees must be active staff from that complaint's village. Dashboard statistics and chart series are calculated from MongoDB data, not fixed display values.
