# HAPPID — Birthday Calendar Community Platform

> "Never miss a birthday again."

A full-stack web app that lets group admins create birthday communities, invite members, and sync all birthdays to Google Calendar automatically.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | Supabase (PostgreSQL) |
| Auth | Auth0 (Google sign-in) |
| Calendar | Google Calendar API |
| Email | SendGrid |
| Push Notifications | Web Push (VAPID) |

---

## Project Structure

```
happid/
├── client/                  # React frontend
│   ├── src/
│   │   ├── pages/           # Landing, Dashboard, CommunityView, CommunityForm, Profile, Settings
│   │   ├── components/      # Navbar, BirthdayCalendar, UpcomingBirthdays, MemberCard, etc.
│   │   └── utils/api.js     # Axios instance
│   └── .env.example
├── server/                  # Express API
│   ├── routes/              # users, communities, members, calendar
│   ├── middleware/auth.js   # Auth0 JWT verification
│   ├── services/            # supabase, googleCalendar, sendgrid
│   └── .env.example
├── supabase/
│   └── schema.sql           # Run this in your Supabase SQL editor
└── package.json             # Root scripts to run both servers
```

---

## Setup Guide

Follow these steps in order. Each section tells you exactly where to go and what values to copy.

---

### Step 1 — Supabase (Database)

**What it does:** Stores users, communities, members, and calendar sync settings.

1. Go to [supabase.com](https://supabase.com) and create a free account.
2. Click **New Project**. Choose a name (e.g., `happid`), set a database password, and pick a region.
3. Wait for the project to finish provisioning (~1 minute).
4. Go to **SQL Editor** (left sidebar) and paste the entire contents of `supabase/schema.sql`, then click **Run**.
5. Go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role** secret (under "Project API keys") → `SUPABASE_SERVICE_ROLE_KEY`

> Warning: Never expose the `service_role` key in the frontend. It bypasses Row Level Security.

Add to `server/.env`:
```env
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

---

### Step 2 — Auth0 (Authentication)

**What it does:** Handles Google sign-in, issues JWT tokens your server validates.

#### 2a — Create a Tenant

1. Go to [auth0.com](https://auth0.com) and create a free account.
2. Create a new **Tenant** (or use the default one). Note your **domain** — it looks like `your-tenant.auth0.com`.

#### 2b — Create a Single Page Application

1. In the Auth0 dashboard go to **Applications → Applications → Create Application**.
2. Name it `Happid Web`, select **Single Page Application**, click **Create**.
3. Under **Settings**, fill in:
   - **Allowed Callback URLs:** `http://localhost:5173`
   - **Allowed Logout URLs:** `http://localhost:5173`
   - **Allowed Web Origins:** `http://localhost:5173`
4. Scroll down and click **Save Changes**.
5. Copy the **Client ID** → `VITE_AUTH0_CLIENT_ID`
6. Copy the **Domain** → `VITE_AUTH0_DOMAIN`

Add to `client/.env`:
```env
VITE_AUTH0_DOMAIN=your-tenant.auth0.com
VITE_AUTH0_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_AUTH0_AUDIENCE=https://api.happid.app
```

#### 2c — Create an API (for your backend)

1. Go to **Applications → APIs → Create API**.
2. Name: `Happid API`, Identifier: `https://api.happid.app` (a URI identifier, not a real URL).
3. Click **Create**.
4. The **Identifier** is your `AUTH0_AUDIENCE`.

Add to `server/.env`:
```env
AUTH0_DOMAIN=your-tenant.auth0.com
AUTH0_AUDIENCE=https://api.happid.app
```

#### 2d — Enable Google Social Connection

1. Go to **Authentication → Social → Google / Gmail**.
2. Toggle it **ON**.
3. For local development, Auth0 provides its own test Google OAuth app by default — no Google credentials needed yet.
4. Go to **Applications → Happid Web → Connections** tab and confirm **Google** is enabled.

> For production: use your own Google OAuth credentials in the Auth0 Google connection to remove Auth0 branding from the consent screen.

---

### Step 3 — Google Calendar API

**What it does:** Syncs approved member birthdays as yearly all-day events to each user's Google Calendar.

1. Go to [Google Cloud Console](https://console.cloud.google.com).
2. Create a new project named `happid`.
3. Go to **APIs & Services → Library**, search for **Google Calendar API**, and click **Enable**.
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client IDs**.
5. Application type: **Web application**, name it `Happid`.
6. Add **Authorized redirect URIs:** `http://localhost:3001/oauth2callback`
7. Click **Create** and copy:
   - **Client ID** → `GOOGLE_CLIENT_ID`
   - **Client Secret** → `GOOGLE_CLIENT_SECRET`

Add to `server/.env`:
```env
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxx
```

> **How calendar sync works in v1:** When a user enables sync for a community, the frontend passes their Google access token (from Auth0's Google social connection) to the backend. The backend uses the `googleapis` library to insert birthday events. To expose the Google access token from Auth0, you need to configure the Auth0 Google connection to request the `https://www.googleapis.com/auth/calendar.events` scope — see the Auth0 docs on [requesting additional scopes from social providers](https://auth0.com/docs/authenticate/identity-providers/social-identity-providers/google).

---

### Step 4 — SendGrid (Email Notifications)

**What it does:** Sends birthday reminder emails and admin pending-approval notifications.

1. Go to [sendgrid.com](https://sendgrid.com) and create a free account (100 emails/day free tier).
2. Go to **Settings → API Keys → Create API Key**.
3. Name: `Happid`, permission: **Restricted Access → Mail Send**.
4. Copy the API key (shown only once) → `SENDGRID_API_KEY`.
5. Go to **Settings → Sender Authentication → Single Sender Verification** and verify an email address.
6. Use that verified email as `SENDGRID_FROM_EMAIL`.

Add to `server/.env`:
```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxxxx
SENDGRID_FROM_EMAIL=hello@happid.app
```

> SendGrid is optional. The server skips email sending gracefully if the API key is not set.

---

### Step 5 — Web Push VAPID Keys (Push Notifications)

**What it does:** Enables browser push notifications for upcoming birthdays.

Generate keys once by running:
```bash
cd server && npx web-push generate-vapid-keys
```

Copy the output:

```env
VAPID_PUBLIC_KEY=Bxxxxxxxxxxxxxxxx...
VAPID_PRIVATE_KEY=xxxxxxxxxxxxxxxx...
VAPID_EMAIL=mailto:hello@happid.app
```

> Push notifications are optional for v1. The app runs fine without them.

---

## Running the App

### 1. Install dependencies

```bash
# From the happid/ root directory:
npm install          # installs concurrently
npm run install:all  # installs server/ and client/ dependencies
```

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
# Open server/.env and fill in Supabase, Auth0, Google, SendGrid values

cp client/.env.example client/.env
# Open client/.env and fill in VITE_AUTH0_DOMAIN, VITE_AUTH0_CLIENT_ID, VITE_AUTH0_AUDIENCE
```

### 3. Start the dev servers

```bash
npm run dev
```

This starts:
- **API server** on `http://localhost:3001`
- **React app** on `http://localhost:5173`

Open [http://localhost:5173](http://localhost:5173).

---

## Key User Flows

### Creating a Community
1. Sign in with Google → redirected to Dashboard
2. Click **Create** → enter name and optional description
3. Share the generated invite link or QR code with your group

### Joining via Invite Link
1. Member clicks the link → public join form (no login required)
2. Fills in name, birthday, optional wishlist
3. Admin receives email notification of pending approval
4. Admin approves from the **Approvals** tab
5. Birthday appears on the community calendar

### Google Calendar Sync
1. Go to **Settings**
2. Toggle a community's sync switch ON
3. The server inserts yearly all-day birthday events for all approved members into your Google Calendar

---

## Deployment Checklist

When deploying to production, update these values everywhere:

**Auth0 → Application Settings → Allowed URLs:**
```
https://yourdomain.com
```

**server/.env:**
```env
CLIENT_URL=https://yourdomain.com
```

**client/.env:**
```env
VITE_AUTH0_DOMAIN=your-tenant.auth0.com
VITE_AUTH0_CLIENT_ID=...
VITE_AUTH0_AUDIENCE=https://api.happid.app
```

**Recommended hosting:**
- Backend: Railway, Render, or Fly.io
- Frontend: Vercel or Netlify (`npm run build` inside `client/`)

---

## Environment Variables Reference

### `server/.env`

| Variable | Source |
|----------|--------|
| `PORT` | Default `3001` |
| `CLIENT_URL` | Your frontend URL |
| `AUTH0_DOMAIN` | Auth0 → Application Settings |
| `AUTH0_AUDIENCE` | Auth0 → APIs → Identifier |
| `SUPABASE_URL` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |
| `GOOGLE_CLIENT_ID` | Google Cloud Console → Credentials |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console → Credentials |
| `SENDGRID_API_KEY` | SendGrid → Settings → API Keys |
| `SENDGRID_FROM_EMAIL` | Your verified SendGrid sender |
| `VAPID_PUBLIC_KEY` | `npx web-push generate-vapid-keys` |
| `VAPID_PRIVATE_KEY` | `npx web-push generate-vapid-keys` |
| `VAPID_EMAIL` | `mailto:your@email.com` |

### `client/.env`

| Variable | Source |
|----------|--------|
| `VITE_AUTH0_DOMAIN` | Auth0 → Application Settings |
| `VITE_AUTH0_CLIENT_ID` | Auth0 → Application Settings |
| `VITE_AUTH0_AUDIENCE` | Auth0 → APIs → Identifier |
