# Vishal Agarwal — Personal & Mentorship Website

A full-stack personal brand + mentorship site:

- **3D greeting hero** (react-three-fiber) merging two animated designs (floating
  paths + elegant geometric shapes) with a gold-themed dark UI.
- **Self-managed content** — an admin panel (Facebook-style posting) for
  Achievements/Work and Goals with task tracking. Every card has a **visibility
  eye-toggle** in its top-right corner.
- **Paid mentorship & consultancy** with a **calendar booking** flow.
- **Bkash payments** — manual TrxID verification now, official PGW auto-checkout
  drops in when you add merchant credentials.
- **Video section**, social links, and editable site settings.
- One-command deploy to **Railway**.

## Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind + shadcn/ui · framer-motion ·
react-three-fiber/drei · Prisma + PostgreSQL · Cloudinary · jose (JWT auth).

---

## 1. Local development

```bash
npm install
cp .env.example .env      # then fill the values (see below)
npm run db:push           # create tables in your dev database
npm run db:seed           # create admin + sample content
npm run dev               # http://localhost:3000
```

Admin panel: <http://localhost:3000/admin> → log in with `ADMIN_USERNAME` /
`ADMIN_PASSWORD` from your `.env`.

> You need a PostgreSQL database for local dev. Quickest: a free Railway/Neon/
> Supabase Postgres, and paste its connection string into `DATABASE_URL`.

### Environment variables

| Variable | Required | What it is |
|---|---|---|
| `DATABASE_URL` | ✅ | Postgres connection string (Railway sets this for you). |
| `AUTH_SECRET` | ✅ | Long random string for signing login sessions. `openssl rand -base64 48`. |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | ✅ | Seeds the admin login on first deploy. |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | ✅ for uploads | Image/video uploads. Free at cloudinary.com. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | ➖ | Same cloud name, browser-safe. |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Your public URL (e.g. `https://yourname.up.railway.app`). Used for payment callbacks. |
| `BKASH_*` | ➖ | Only for official Bkash PGW auto-checkout. Leave blank for manual mode. |

---

## 2. Cloudinary (uploads)

1. Create a free account at <https://cloudinary.com>.
2. Dashboard → copy **Cloud name**, **API Key**, **API Secret**.
3. Put them in the three `CLOUDINARY_*` env vars (and the cloud name in
   `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`).

Without these, the site still runs — you just can't upload images/videos/models
from the admin panel.

---

## 3. The 3D model of you

The hero shows an animated **gold placeholder** until you upload a real model.
To get a model of yourself:

1. Take a few clear photos of yourself (front + sides).
2. Make a `.glb` with a free tool: **meshy.ai**, **lumalabs.ai (Genie)**, or
   **Hyper3D Rodin**. Export **`.glb`**.
3. Admin → **Settings → 3D model (.glb) → Upload**. Done — it replaces the
   placeholder automatically and auto-rotates.

Keep the `.glb` under ~15 MB for fast loading.

---

## 4. Bkash payments

**Manual mode (default, no merchant account):**
1. Admin → **Settings → Payment** → enter your Bkash number + type + instructions.
2. Clients book, send you money, and paste their **TrxID**.
3. Admin → **Bookings** → verify the TrxID in your Bkash app → **Confirm**.

**Auto mode (optional):** when you get a Bkash **merchant** account, set the
`BKASH_*` env vars. A "Pay with Bkash" button appears that tokenizes and
auto-confirms payments. No code changes needed.

---

## 5. Deploy to Railway

1. Push this folder to a GitHub repo (or use `railway up` from the CLI).
2. On <https://railway.app> → **New Project → Deploy from GitHub repo**
   (or **Empty Project**).
3. **Add a database:** New → **Database → PostgreSQL**. Railway auto-injects
   `DATABASE_URL` into your service.
4. **Set variables** on the web service (Variables tab): `AUTH_SECRET`,
   `ADMIN_USERNAME`, `ADMIN_PASSWORD`, the three `CLOUDINARY_*`,
   `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, and `NEXT_PUBLIC_SITE_URL`
   (set this to your Railway public domain once generated).
5. Railway builds with Nixpacks. On start it runs `prisma db push` + the seed,
   then `next start`. (Configured in `railway.json`.)
6. **Networking → Generate Domain** to get your public URL. Put that URL into
   `NEXT_PUBLIC_SITE_URL` and redeploy.

That's it — your site is live and the admin panel works immediately.

### First login

`ADMIN_USERNAME` / `ADMIN_PASSWORD`, then go to **Account** and change the
password (your initial password was shared during setup, so rotate it).

---

## 6. Admin panel guide

- **Achievements** — add work/awards with photo or video. Eye button (top-right
  of each card) shows/hides it on the site. Pin to keep important ones on top.
- **Goals** — add goals, add tasks, tick them off → the progress bar updates
  live on the site. Eye button controls visibility.
- **Packages** — your mentorship/consultancy offers + prices (editable anytime).
- **Bookings** — every request lands here; verify payment → Confirm/Reject.
- **Availability** — add the time slots clients can pick on the calendar.
- **Videos** — paste YouTube links (or upload files) for the bottom section.
- **Settings** — name, bio, hero text, profile photo, 3D model, Bkash number,
  social links, contact.
- **Account** — change your password.

---

## Project structure

```
prisma/schema.prisma      data model
prisma/seed.mjs           seeds admin + defaults (runs on each deploy)
src/app/                  pages + API routes (App Router)
  api/admin/*             protected CRUD (auth via middleware)
  api/bookings, /availability, /payments/bkash/*   public + payment
src/components/ui/*       shadcn primitives + the two hero designs
src/components/           hero, avatar-3d, sections/*, site/*, admin/*
src/lib/                  db, auth, settings, cloudinary, bkash, helpers
src/middleware.ts         locks /admin and /api/admin
```
