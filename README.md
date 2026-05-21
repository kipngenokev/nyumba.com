# Nyumba 🏠

A minimalist property-management marketplace for Kenya. House-seekers browse and contact agents;
agents manage their listings; admins register and oversee verified agents.

The system is split into **two independent applications**:

```
Nyumba/
├── backend-spring/  Java 21 + Spring Boot REST API · JPA + SQLite · file uploads   (port 4000)
└── frontend/        Next.js 15 (App Router) UI · server-rendered, SEO-friendly      (port 3000)
```

---

## Table of contents

- [Roles & features](#roles--features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Quick start](#quick-start)
- [Demo logins](#demo-logins)
- [Configuration](#configuration)
- [Backend API](#backend-api)
- [Auth & security model](#auth--security-model)
- [Media uploads](#media-uploads)
- [Frontend features](#frontend-features)
- [SEO](#seo)
- [Database & seed data](#database--seed-data)
- [npm scripts](#npm-scripts-root)
- [Production notes](#production-notes)

---

## Roles & features

**House-seekers (public — no account):**
- Search/filter listings by location, house type and max price.
- Listing detail with an Instagram-style swipe gallery (photos + video), price, amenities,
  Google Maps location link, and a **verified-agent** badge.
- Contact an agent three ways: one-tap **WhatsApp** (pre-filled message), **call**, or an
  on-page **inquiry form**.

**Agents (admin-created accounts):**
- Dashboard with stats (active listings, total listings, unread inquiries).
- Create, **edit** and delete listings — title, type, price, location, Google Maps link,
  description, amenities, and photo/video upload (re-uploading replaces the media set).
- Toggle availability (Available / Taken).
- Read the inquiry inbox (name, email, phone, message, date).

**Admins:**
- Admin dashboard with platform stats (total/active agents, total listings).
- **Register verified agents** (name, email, phone, agency, temporary password).
- Manage agents: **suspend / reactivate / delete**.
- Agents do **not** self-register — only admins create them.

House types: **Bedsitter, Studio, 1 / 2 / 3 Bedroom, Maisonette**.

---

## Tech stack

**Backend (`backend-spring/`)**
- Java 21, Spring Boot 3.3.5 (Spring MVC, Spring Data JPA)
- SQLite via `sqlite-jdbc` + Hibernate community `SQLiteDialect`
- JWT auth (`jjwt`) in an httpOnly cookie; passwords hashed with **BCrypt** (`spring-security-crypto`)
- File uploads via Spring multipart, served statically at `/uploads`
- API docs via **springdoc-openapi** (Swagger UI)
- Built with Maven → executable fat jar

**Frontend (`frontend/`)**
- Next.js 15 (App Router), React 18, TypeScript
- Tailwind CSS (minimalist theme: paper/charcoal/gold, Fraunces display + Inter body)
- Self-hosted fonts via `next/font/local` (no network fetch at build/runtime)
- Server Components fetch the backend for SSR; browser API/media calls are proxied via
  Next.js rewrites

---

## Architecture

The backend owns all state (database, business logic, auth, validation, uploaded media). The
frontend has **no database and no business logic**. Its Server Components fetch the backend
directly for SSR (good for SEO), while the browser's `/api/*` and `/uploads/*` requests are
transparently **proxied to the backend** through Next.js rewrites — so the auth cookie stays
first-party and there is no CORS to manage in the browser.

```
browser ──/api/*, /uploads/*──▶ frontend (Next rewrites) ──▶ backend :4000
browser ──page request──▶ frontend SSR ──server-side fetch──▶ backend :4000
```

If the backend is briefly unavailable (e.g. still booting), the public pages degrade gracefully
to a "temporarily unavailable" message instead of crashing.

---

## Project structure

```
backend-spring/
├── pom.xml
├── src/main/resources/application.properties
└── src/main/java/com/nyumba/
    ├── NyumbaApplication.java          app entry (also creates data/ & uploads/ dirs)
    ├── config/
    │   ├── BeansConfig.java            BCrypt PasswordEncoder bean
    │   ├── WebConfig.java              CORS + static /uploads handler
    │   ├── OpenApiConfig.java          Swagger metadata + cookie security scheme
    │   └── DataSeeder.java             first-run seed (admin, agents, listings)
    ├── model/                          JPA entities: Admin, Agent, Listing, Media, Inquiry
    ├── repo/                           Spring Data repositories
    ├── service/                        business logic: Admin/Agent/Listing/Inquiry/Upload
    ├── web/                            controllers: Auth/Admin/Listing/Inquiry/Upload/Health
    ├── auth/                           JwtService, CookieService, AuthSupport, SessionUser
    ├── dto/Dtos.java                   request/response records (matches frontend shapes)
    ├── error/                          ApiException + GlobalExceptionHandler
    └── util/Ids.java                   id + slug helpers

frontend/
├── next.config.mjs                     proxy rewrites (/api, /uploads) + images
├── tailwind.config.ts
└── src/
    ├── app/
    │   ├── page.tsx                    home (hero, search, featured)
    │   ├── listings/page.tsx           search results
    │   ├── listings/[slug]/page.tsx    listing detail (+ JSON-LD, sticky mobile contact bar)
    │   ├── about/page.tsx
    │   ├── agent/login/page.tsx
    │   ├── agent/dashboard/page.tsx
    │   ├── agent/new/page.tsx
    │   ├── agent/listings/[id]/edit/page.tsx
    │   ├── admin/login/page.tsx
    │   ├── admin/page.tsx              admin dashboard (agent management)
    │   ├── sitemap.ts, robots.ts, not-found.tsx, layout.tsx, globals.css
    │   └── fonts/                      self-hosted Inter + Fraunces
    ├── components/                     SiteHeader, SiteFooter, MobileNav, SearchFilters,
    │                                   ListingCard, MediaGallery, ListingForm, ListingControls,
    │                                   InquiryForm, LoginForm, LogoutButton, AgentManager
    └── lib/
        ├── api.ts                      server-side backend fetchers (SSR, cookie forwarding)
        ├── session.ts                  resolves current user via /api/auth/me
        └── constants.ts                shared house types, amenities, price formatting
```

---

## Quick start

**Prerequisites:** Java 21 (JDK), Maven 3.8+, Node 18+.

```bash
# 1. install the root dev runner (concurrently)
npm install

# 2. install frontend deps + build the Spring Boot jar
npm run install:all

# 3. start both apps together (Spring Boot :4000 + Next :3000)
npm run dev
```

Open **http://localhost:3000**. The database is created and **seeded automatically on first run**.

Run each app on its own instead:

```bash
cd backend-spring && mvn spring-boot:run    # backend → http://localhost:4000
npm --prefix frontend run dev               # frontend → http://localhost:3000
```

> Note: `npm run dev` is only a convenience launcher — `dev:backend` actually invokes
> `mvn spring-boot:run`. The backend does not depend on Node.

---

## Demo logins

| Role  | Login page     | Email               | Password      |
| ----- | -------------- | ------------------- | ------------- |
| Admin | `/admin/login` | `admin@nyumba.test` | `admin123`    |
| Agent | `/agent/login` | `grace@nyumba.test` | `password123` |
| Agent | `/agent/login` | `david@nyumba.test` | `password123` |

---

## Configuration

**Backend** — `backend-spring/src/main/resources/application.properties` (all overridable by env var):

| Property / env             | Default                         | Purpose                                  |
| -------------------------- | ------------------------------- | ---------------------------------------- |
| `PORT`                     | `4000`                          | HTTP port                                |
| `DB_PATH`                  | `./data/nyumba.db`              | SQLite file path                         |
| `AUTH_SECRET`              | dev placeholder                 | JWT signing secret (**change in prod**)  |
| `CORS_ORIGIN`              | `http://localhost:3000`         | Allowed browser origin for `/api/**`     |
| `UPLOADS_DIR`              | `./uploads`                     | Where uploaded media is stored/served    |
| `COOKIE_SECURE`            | `false`                         | Set `true` behind HTTPS in production    |

**Frontend** — `frontend/.env`:

| Variable                | Default                  | Purpose                                            |
| ----------------------- | ------------------------ | -------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`  | `http://localhost:3000`  | Canonical site URL for SEO metadata/sitemap/robots |
| `BACKEND_INTERNAL_URL`  | `http://localhost:4000`  | Backend target for SSR fetch + proxy rewrites      |

---

## Backend API

**Interactive docs (Swagger UI):** with the backend running, open
**http://localhost:4000/swagger-ui.html** — auto-generated from the controllers, with a
*Try it out* button. Raw OpenAPI spec: `http://localhost:4000/v3/api-docs`. Log in via
`POST /api/auth/login` or `POST /api/admin/login` first; the session cookie is then sent
automatically on protected calls.

Auth column: **A** = admin session, **G** = agent session, — = public.

| Method | Path                          | Auth | Purpose                          |
| ------ | ----------------------------- | ---- | -------------------------------- |
| GET    | `/api/health`                 | —    | Service health check             |
| POST   | `/api/auth/login`             | —    | Agent log in (sets cookie)       |
| POST   | `/api/auth/logout`            | —    | Clear session                    |
| GET    | `/api/auth/me`                | G/A  | Current user (role-aware)        |
| POST   | `/api/admin/login`            | —    | Admin log in (sets cookie)       |
| GET    | `/api/admin/agents`           | A    | List agents (+ listing/inquiry counts) |
| POST   | `/api/admin/agents`           | A    | Register a verified agent        |
| PATCH  | `/api/admin/agents/:id`       | A    | Suspend / reactivate agent       |
| DELETE | `/api/admin/agents/:id`       | A    | Delete agent (and their data)    |
| GET    | `/api/listings`               | —    | Search (`q`, `type`, `maxPrice`) |
| GET    | `/api/listings/recent`        | —    | Newest available (`take`)        |
| GET    | `/api/listings/by-slug/:slug` | —    | Listing detail                   |
| GET    | `/api/listings/slugs`         | —    | Slugs for the sitemap            |
| GET    | `/api/listings/mine`          | G    | The agent's listings             |
| GET    | `/api/listings/mine/:id`      | G    | One owned listing (edit prefill) |
| POST   | `/api/listings`               | G    | Create listing                   |
| PATCH  | `/api/listings/:id`           | G    | Edit fields/price/amenities/media/availability |
| DELETE | `/api/listings/:id`           | G    | Delete listing                   |
| POST   | `/api/upload`                 | G    | Upload one image/video           |
| POST   | `/api/inquiries`              | —    | Send an inquiry to an agent      |
| GET    | `/api/inquiries/mine`         | G    | The agent's inbox                |
| PATCH  | `/api/inquiries/:id`          | G    | Mark inquiry read                |

Errors return `{ "error": "message" }` with the appropriate HTTP status.

---

## Auth & security model

- **Sessions** are a JWT (`{ id, role, name, email }`, 7-day expiry) stored in an **httpOnly
  cookie** named `nyumba_session`, set on login and cleared on logout.
- **Roles:** `agent` and `admin`. Agent and admin routes are isolated — an agent token cannot
  reach admin endpoints (`403`) and vice-versa.
- **Passwords** are hashed with BCrypt; plaintext is never stored.
- **Suspension:** a suspended agent cannot log in (`403`), and an agent suspended mid-session is
  logged out on their next page load (the frontend validates via `/api/auth/me`, which re-checks
  the active flag for agents).
- Browser ↔ backend stays same-origin via the Next proxy, so the cookie is first-party with no
  CORS exposure. The backend also sets permissive CORS for direct API/Swagger use in dev.

---

## Media uploads

- Endpoint: `POST /api/upload` (agent only), `multipart/form-data` field `file`.
- **Limits & formats:** images `JPG / PNG / WebP` ≤ **5 MB**; video `MP4 / WebM` ≤ **50 MB**.
  Anything else → `415`; oversize → `413`.
- Stored under `backend-spring/uploads/` and served at `/uploads/<uuid>.<ext>`.
- Listing media URLs are relative (`/uploads/…`) and reach the backend through the frontend proxy.

---

## Frontend features

- **Minimalist UI** inspired by clean editorial fashion sites — paper background, charcoal text,
  warm gold accent, Fraunces serif headings + Inter body, generous whitespace.
- **Instagram-style media gallery** on listing detail: one item per frame, swipe on touch,
  prev/next arrows on desktop hover, dot indicators + `n/n` counter; images fill the frame.
- **Search & filtering** by location, type and price; responsive listing-card grid.
- **Agent contact**: WhatsApp deep link (pre-filled message), tap-to-call, and an inquiry form.
- **Mobile responsive**: device-width viewport + theme-color, a hamburger nav menu, a sticky
  bottom contact bar (price + WhatsApp) on listing pages, and single-column layouts on small
  screens.
- **Graceful degradation**: if the backend is unreachable, public pages show a friendly
  "temporarily unavailable" message instead of erroring.

---

## SEO

**Implemented:**
- Server-side rendering of all public pages (crawlers receive full HTML).
- Per-page `<title>` + meta description (dynamic per listing), OpenGraph tags, one `<h1>` per page,
  semantic headings, image `alt` text, `lang="en"`.
- **JSON-LD structured data**: `RealEstateAgent` org sitewide + `Apartment` + `Offer` (price,
  availability, location) on each listing → eligible for rich results.
- Dynamic `sitemap.xml` (all listing URLs) and `robots.txt` (disallows `/agent`, `/api`).
- Self-hosted fonts for better LCP / Core Web Vitals.

**Known gaps (not yet done):** canonical tags (esp. for filtered listing URLs), `noindex` on
filtered variants, ISR/caching (pages are currently `force-dynamic`), `next/image` optimization,
and a default social/OG image. See discussion in the project notes.

---

## Database & seed data

- **SQLite** at `backend-spring/data/nyumba.db`; schema auto-managed by Hibernate
  (`ddl-auto=update`). The Hikari pool is capped at 1 connection (SQLite is single-writer).
- On first run (empty DB) `DataSeeder` creates: **1 admin, 2 agents, 6 listings (with photos),
  and 1 sample inquiry**.
- **Reset:** `npm run db:reset` deletes `backend-spring/data` and `backend-spring/uploads`; the
  next start reseeds.

---

## npm scripts (root)

| Script                 | Does                                                              |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run install:all`  | Installs frontend deps **and** builds the backend jar            |
| `npm run dev`          | Runs backend (`mvn spring-boot:run`) + frontend (`next dev`)     |
| `npm run dev:backend`  | Backend only (Maven)                                             |
| `npm run dev:frontend` | Frontend only (Next dev)                                         |
| `npm run build`        | Builds backend jar + frontend production build                   |
| `npm run build:backend`| Maven package → `backend-spring/target/nyumba-backend-1.0.0.jar` |
| `npm start`            | Runs the built jar + `next start`                                |
| `npm run db:reset`     | Wipes the SQLite DB + uploads (reseeds on next start)            |

---

## Production notes

- Set a strong `AUTH_SECRET`, real URLs (`NEXT_PUBLIC_SITE_URL`, `BACKEND_INTERNAL_URL`,
  `CORS_ORIGIN`), and `COOKIE_SECURE=true` behind HTTPS.
- Swap SQLite for Postgres in `application.properties` (datasource URL/driver + Hibernate dialect).
- Move uploads to object storage (S3/R2) for multi-instance deploys; store the returned URL in
  `Media.url`.
- Build the backend with `npm run build:backend` and run with `java -jar` (see `start:backend`).
- Address the SEO gaps above for competitive ranking.
