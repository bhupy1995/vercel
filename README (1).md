# Leads Dashboard

A small Next.js dashboard that runs your lead-to-form query and shows a
leads-over-time chart plus a table. Deployable to Vercel.

## What's inside

- `app/page.js` — the dashboard UI (month/year filter, chart, table)
- `app/api/leads/route.js` — runs your SQL and returns JSON (phone numbers masked)
- `lib/db.js` — pooled MySQL connection
- `middleware.js` — Basic Auth gate so the page isn't publicly readable

## Before you start — the one thing that decides if this works

**Vercel's servers must be able to reach your database.** Vercel functions run
in the cloud with rotating IPs, so:

- If your warehouse is on the public internet, allow connections and use a
  read-only user (credentials go in env vars, never in code).
- If it's only on an internal network / VPN, plain Vercel can't reach it. You'd
  need a connection pooler or tunnel exposed to the internet, or you host the
  app somewhere inside your network instead. Sort this out first.

## 1. Run it locally

```bash
npm install
cp .env.example .env.local      # then fill in your real DB values
npm run dev
```

Open http://localhost:3000. If the table loads, your query and connection work.

## 2. Push to a Git repo

```bash
git init
git add .
git commit -m "Leads dashboard"
git remote add origin <your-repo-url>
git push -u origin main
```

## 3. Deploy on Vercel

1. Go to vercel.com → **Add New → Project** → import the repo.
2. Framework preset auto-detects **Next.js**. Leave build settings default.
3. Under **Environment Variables**, add every key from `.env.example` with your
   real values (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DASHBOARD_USER`,
   `DASHBOARD_PASS`, etc.).
4. Click **Deploy**.

Prefer the CLI? `npm i -g vercel && vercel` from this folder, then add the env
vars in the dashboard and run `vercel --prod`.

## 4. Log in

The site will prompt for the username/password you set in `DASHBOARD_USER` /
`DASHBOARD_PASS`.

## Notes & safeguards

- **Phone numbers are masked** server-side (last 4 digits only) so raw PII never
  reaches the browser. Remove the mask only if you're certain that's allowed.
- **Basic Auth is the minimum.** For a wider audience, swap it for proper SSO
  (e.g. Vercel's auth, Auth.js, or your company login).
- **Row cap:** the API returns up to 5,000 rows per request. For the full table,
  add pagination or aggregate in SQL.
- The query references two schemas (`analytics_reporting`,
  `pgsql_collegedekho`) in one MySQL connection, matching how it runs today.

## Alternative: Metabase

You already run Metabase. If the goal is just to show this data to a team,
saving this query as a Metabase question and adding it to a dashboard is far
less work — it's already inside your network with auth handled. Reach for Vercel
when you need a custom, branded, or public-facing UI.
