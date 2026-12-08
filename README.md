# NCPL Internship Platform

NExcellent Consultancy Private Limited's corporate website and internship MVP. The public catalogue is paired with student, administrator and mentor workspaces.

## Stack

- TanStack Start, React, TypeScript and Tailwind CSS.
- Cloudflare Workers deployment through the existing TanStack/Nitro configuration.
- PostgreSQL through Neon’s serverless HTTP driver.
- Redis sessions through Upstash Redis REST.
- Passwords hashed with bcrypt. Session IDs are random, stored in Redis, and sent only in HttpOnly, SameSite cookies.

## Install on a phone

The public app includes a web app manifest, Android install icons, iOS home-screen metadata, and a service worker for public pages and static assets. On Android, open the HTTPS site in Chrome and choose **Install app** or **Add to Home screen**. On iPhone or iPad, open it in Safari, tap **Share**, then **Add to Home Screen**. Account pages and API responses are excluded from the service worker cache. App-store listings and native device integrations can be added later without changing the public site URLs.

## Local setup

1. Create a PostgreSQL database and run [database/postgres-schema.sql](database/postgres-schema.sql).
2. Create an Upstash Redis database and copy its REST URL and token.
3. Copy .env.example to .env.local, then set DATABASE_URL, REDIS_REST_URL, and REDIS_REST_TOKEN.
4. Install dependencies with npm install.
5. Start the app with npm run dev.

The .env.local file is ignored by Git. Keep credentials server-only and never add a VITE_ prefix.

## Accounts and roles

Public registration creates student accounts only. Sign up at /internship/login. Promote the first trusted administrator directly in PostgreSQL after verifying the account:

```sql
update profiles
set role = 'admin'
where id = (select id from auth_users where email = 'admin@example.com');
```

The shared login page has student, instructor and admin entry points. Instructor accounts use the internal `mentor` role and must be provisioned by NCPL administrators. Never expose an instructor or admin role in public signup.

## Local dashboard preview

When running npm run dev, these local-only accounts open seeded sample dashboards even before PostgreSQL and Redis are configured:

- Admin: admin@ncpl.demo / NCPLAdmin2026!
- Student: student@ncpl.demo / NCPLStudent2026!
- Instructor: instructor@ncpl.demo / NCPLInstructor2026!

The local sample accounts and sample dashboard data are disabled in production builds. Local demo course edits and homework uploads exist only in process memory and clear when the dev server restarts. Demo payments and attendance are clearly labelled samples. Use the top-menu Join Internship button to open the student registration form.

## Deploy

Configure DATABASE_URL, REDIS_REST_URL, REDIS_REST_TOKEN, and INTEGRATION_ENCRYPTION_KEY as server-side Cloudflare Worker secrets, run the current PostgreSQL schema against the production database, then build with npm run build and publish with the existing Cloudflare deployment flow. Use separate development and production databases and enable backups. Generate the encryption key from a secure random source and keep a protected backup; saved integration credentials cannot be decrypted if this key is lost.

The app provides secure configuration fields and dashboard surfaces for Teams and Razorpay. Microsoft Graph requires a Microsoft Entra app, tenant admin consent, meeting organizer access, and Graph calendar/attendance permissions. Razorpay requires separate test and live API keys plus webhook secrets. Until credentials and permissions are configured, the app shows local sample data and cannot report real attendance or payments. Official PDFs require an NCPL-approved template. Homework files and PDF templates are stored in PostgreSQL with a 4 MB upload limit; configure database capacity and backups before accepting real uploads.

### Harbor Deploy

Use Harbor's **repository Dockerfile** build mode (or automatic detection with the root `Dockerfile` present). Do not select the static Vite/Nginx output mode: this app needs its server routes and outputs a Node server, not a `dist/` static site. The Dockerfile builds with Nitro's `node_server` preset and serves on port `8080`; Harbor supplies `DATABASE_URL`, `REDIS_REST_URL`, `REDIS_REST_TOKEN`, and `INTEGRATION_ENCRYPTION_KEY` as runtime environment values.

## API surface

- POST /api/auth/signup and POST /api/auth/login — student signup and account sign-in.
- GET|POST /api/auth/session — session lookup and sign-out.
- GET|POST /api/programmes — catalogue and administrator programme creation.
- GET|POST|PATCH /api/applications — student applications and administrator review.
- GET|POST|PATCH /api/activities — activity journals and mentor/admin review.
- GET /api/learning-hub — course schedules, resources, homework, attendance and payment dashboard data.
- POST /api/homework and POST /api/pdf-templates — private homework uploads and admin PDF templates.
- GET /api/documents — student acceptance letters and course completion certificates.
- POST /api/integrations — admin-only encrypted Microsoft and Razorpay credentials.
