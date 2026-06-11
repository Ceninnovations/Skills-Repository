# Skills Repository

A curated skills & software repository for the Titanium ecosystem (OpenClaw + Hermes).
Monorepo with a NestJS API and a Nuxt 3 frontend.

```
backend/    NestJS + Mongoose + JWT API  (port 4000)
frontend/   Nuxt 3 + Tailwind + Pinia UI (port 3000)
```

## Quick start

No database install required — the API uses an **in-memory MongoDB** in dev and
**auto-seeds** the real imported catalog on first boot: **23 categories, 123 skills,
7 Titanium apps**, and a super admin. The catalog was scraped from the existing
marketplace (see `existing-site/`) into `backend/src/seed/catalog.seed.json`; the skill
ZIPs live in `backend/uploads/imported/` and are served at `/uploads/imported/...`.

### 1. Backend

```bash
cd backend
npm install
npm run build && npm run start        # or: npm run start:dev  (watch mode)
# → http://localhost:4000   (Swagger docs at /docs)
```

Seeded super admin (from `.env`):

```
email:    chad@chadnicely.com
password: ChangeMe123!
```

### 2. Frontend

```bash
cd frontend
corepack pnpm@9 install                # pnpm is used (see note below)
corepack pnpm@9 dev
# → http://localhost:3000  (falls back to 3001/3002 if busy)
```

The frontend reads the API base from `NUXT_PUBLIC_API_BASE` (defaults to `http://localhost:4000`).

## Persistence (optional)

In-memory data is wiped on restart. To persist, set a real connection string in
`backend/.env`:

```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/titanium
```

The auto-seeder only runs when the database is empty, so it is safe against a real DB.

## Notes / decisions

- **Featured This Week** replaces the spec's "Trending This Week" — it is admin-curated
  (`featuredThisWeekSkillIds`), not based on fake metrics, per the product's no-fake-signals rule.
- **Chad's Picks** is polymorphic: it can mix skills *and* Titanium apps
  (`chadsPicks: [{ type, id }]`), matching the mockup.
- **Featured-section membership** (Chad's Skills, Titanium Suite, Featured This Week) is owned by
  `homepage_config` arrays (which also give explicit ordering); `badges.chadRecommended` is a
  display badge only.
- **pnpm** is used for the frontend because `vue@3.5.36`/`3.5.40` are mis-published on npm with
  broken `workspace:*` dependency specs that crash npm's resolver. Vue is pinned to `3.5.28` and
  the whole `@vue/*` family is overridden to match.
- Publishing rules (name/slug/category/short description/icon/zip-or-URL) are enforced server-side.
- Uploads are stored on local disk in dev (`backend/uploads`, served at `/uploads/...`); swap for
  S3/R2 in production.

## API surface

Public: `GET /api/marketplace/homepage`, `/api/skills`, `/api/skills/:slug`,
`/api/categories`, `/api/titanium-apps`.

Admin (JWT + role guard): `/api/admin/auth/*`, `/api/admin/skills*`, `/api/admin/categories*`,
`/api/admin/titanium-apps*`, `/api/admin/homepage`, `/api/admin/uploads*`.

Roles: `super_admin > admin > editor > viewer` (editors manage drafts but cannot publish).
