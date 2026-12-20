# JobTrackr - MERN Job Application Tracker

A small full-stack app that solves a real problem: **keeping track of job applications** once a search grows past what a spreadsheet handles well. Users sign in, log every application (company, role, link, salary, notes), move it through a pipeline (Wishlist → Applied → Interviewing → Offer / Rejected) and see honest stats about their search.

**Live demo:** https://freshersjobtrackr.vercel.app  |  **API:** https://jobtrackr-oeay.onrender.com/api/health
*(The API runs on a free Render instance, so the first request after idle can take ~30 s.)*

**Stack:** MongoDB · Express.js · React · Node.js (+ Mongoose, Zod, Clerk for sign-in, Tailwind/shadcn UI).

## Screenshots

> TODO: add 3-4 screenshots to `docs/screenshots/` and link them here (landing page, Kanban board, application detail sheet, stats cards).

![Board](docs/screenshots/board.png)

---

## 1. Problem & core workflows

| # | Workflow | Where |
|---|----------|-------|
| 1 | Sign up / sign in (email + password or Google) | `/sign-up`, `/sign-in` (Clerk components) |
| 2 | Add an application with validation | "New application" dialog → `POST /api/applications` |
| 3 | Move an application through stages (drag on the board or pick from the dropdown) | `PATCH /api/applications/:id/status` - every change is appended to `statusHistory` |
| 4 | Search / filter by status / sort / switch Board ↔ Table | `GET /api/applications?q=&status=&sort=&page=&limit=` |
| 5 | Open details (notes, job link, status timeline), edit, delete with confirmation | Side sheet, `PATCH` / `DELETE /api/applications/:id` |
| 6 | Dashboard metrics: total, response rate, interview rate, offers + clickable per-stage counts | `GET /api/applications/stats` |
| 7 | Follow-up reminders: set a follow-up date; due-today (amber) and overdue (red) apps are highlighted and listed in a banner | `followUpDate` field, compared to the browser's local date |
| 8 | Sort order and Board/Table view are remembered across reloads | `localStorage` (`usePersistentState` hook) |
| 9 | Applied date auto-fills with today when an app is added as, or moved to, Applied (never overwrites an existing date) | form prefill + client sends local date; server falls back to UTC today |
| 10 | Empty board shows a short guide with an "Add your first application" button | `EmptyBoard.jsx` |
| 11 | Interview checklist per application: rounds with date, questions asked and a "thank-you sent" tick; cards show pending thank-yous | `interviews[]` subdocuments, saved via `PATCH /api/applications/:id` |
| 12 | Stale nudge: Applied-stage apps with no reply for 14+ days get an orange highlight and a "time to chase" banner (hidden if a future follow-up is planned) | computed client-side from applied date / status history |

**Metric definitions** - *submitted* = all applications except Wishlist.
Response rate = apps that ever reached interview/offer/rejected ÷ submitted. Interview rate = apps that ever reached interview/offer ÷ submitted (based on status history).

---

## 2. Architecture

```
backend/                      Express API (all business logic)
  src/
    index.js                  boot: connect Mongo, start HTTP server, graceful shutdown
    app.js                    createApp({ verifyToken, ... }) - pure factory, used by tests
    config/env.js             reads + validates env vars (fails fast if missing)
    config/db.js              mongoose connect/disconnect
    constants/statuses.js     status enum + sort options (single source of truth)
    models/Application.js     Mongoose schema, indexes, toJSON (id, hides userId)
    validators/*.js           Zod schemas for body / params / query
    middleware/auth.js        Clerk JWT verification (jose + JWKS) → req.user.userId
    middleware/validate.js    generic Zod validation → req.valid
    middleware/errorHandler.js  one place that maps every error to a JSON shape
    services/                 data access + rules (ownership, status history, stats)
    controllers/              thin HTTP layer
    routes/                   URL → middleware chain → controller
  tests/applications.test.js  21 integration tests (node:test + supertest + real MongoDB)

frontend/src/
  App.js                      routes + Clerk provider
  lib/api.js                  axios client, token injection, error parsing
  hooks/useApplications.js    list + stats state, CRUD actions, toasts
  pages/                      Landing, Dashboard, AuthPage
  components/applications/    StatsCards, FilterBar, KanbanBoard, ApplicationCard,
                              ApplicationsTable, ApplicationFormDialog,
                              ApplicationDetailSheet, DeleteDialog, StatusBadge
```

Request flow: `route → requireAuth → validate(zod) → controller → service → Mongoose → errorHandler`.

### Design decisions
- **Layered backend** (routes / controllers / services / models) keeps HTTP concerns out of data logic and makes each layer testable.
- **Dependency-injected auth** - `createApp({ verifyToken })` lets tests swap Clerk for a fake verifier without mocking modules.
- **Ownership enforced in every query** (`{ _id, userId }`) - another user's id returns **404**, never leaking existence.
- **Zod `.strict()` schemas** reject unknown fields (e.g. a client trying to set `userId`).
- **Consistent error envelope:** `{ "error": { "code", "message", "details?": [{ field, message }] } }`. The React form maps `details` back to the matching input.
- **Search is regex-escaped** so input like `.*` is treated literally (no regex injection / ReDoS).
- **Compound indexes** `{userId, status}` and `{userId, createdAt}` match the list/stats queries.

---

## 3. API reference

All `/api/applications*` routes need `Authorization: Bearer <Clerk session token>`.

| Method | Path | Body / Query | Success |
|---|---|---|---|
| GET | `/api/health` | - | `200 {status, db}` |
| GET | `/api/clerk/config` | - | `200` public sign-in config |
| GET | `/api/applications` | `q, status, sort(newest\|oldest\|company\|applied_date), page, limit≤100` | `200 {data[], pagination}` |
| GET | `/api/applications/stats` | - | `200 {data: {total, byStatus, responseRate, interviewRate, offers}}` |
| POST | `/api/applications` | `company*, position*, location, jobUrl, status, appliedDate, salaryRange, notes` | `201 {data}` |
| GET | `/api/applications/:id` | - | `200 {data}` |
| PATCH | `/api/applications/:id` | any subset of the fields above (≥1) | `200 {data}` |
| PATCH | `/api/applications/:id/status` | `{status}` | `200 {data}` |
| DELETE | `/api/applications/:id` | - | `204` |

Errors: `400 VALIDATION_ERROR / INVALID_JSON / BAD_REQUEST`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `500 INTERNAL_ERROR`, `503 AUTH_UNAVAILABLE`.

---

## 4. Running locally

Requirements: Node 18+, MongoDB running locally, a Clerk application (free) for sign-in.

```bash
# backend
cd backend
cp .env.example .env         # fill in values
yarn install
yarn dev                     # http://localhost:8002 (EXPRESS_PORT)
yarn test                    # 21 integration tests against MONGO_URL (db: jobtrackr_test)

# frontend
cd frontend
echo "REACT_APP_BACKEND_URL=http://localhost:8002" > .env
yarn install && yarn start   # http://localhost:3000
```

`backend/.env.example`:
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=jobtrackr
EXPRESS_PORT=8002
CORS_ORIGINS=http://localhost:3000
CLERK_PUBLISHABLE_KEY=pk_test_xxx
CLERK_SECRET_KEY=sk_test_xxx
```

---

## 5. Testing

**Automated (backend)** - `yarn test` runs `tests/applications.test.js` (Node's built-in test runner + supertest against a real MongoDB database that is dropped afterwards). Covered:
- auth: missing / invalid token → 401
- create: defaults, status history seeded, `userId` never exposed
- validation: required fields, URL format, status enum, unknown fields, malformed JSON, malformed id, empty update, out-of-range query params
- update: status changes appended once (no duplicate history entries)
- stats: interview credit kept from history after a later rejection
- delete → subsequent 404
- **multi-user isolation** (user B cannot read / edit / delete / list user A's data)
- list: status filter, search, sort, pagination, regex characters treated literally
- stats aggregation values

**Manual / E2E** - full UI flows (sign-in, create, drag between columns, edit, delete, filters, table view) were exercised in the browser and by an automated UI test pass.

### Issues found during development
1. **Jest hung on every Mongo connection** in the dev container (driver + Jest sandbox issue). Switched to Node's built-in `node:test` runner - zero extra dependencies, tests run in < 1 s.
2. Edge case guarded: re-selecting the *same* status must not add a duplicate timeline entry - the service only appends on a real change (regression test included).
3. Edge case guarded: search input with regex characters (`.*`) would match everything if passed raw - input is escaped (regression test included).

---

## 6. Known limitations

- Free-tier hosting: the Render API sleeps when idle, so the first load can be slow.
- Board/table load at most 100 applications at once (API supports pagination; UI pagination not built yet).
- Drag-and-drop uses the native HTML5 API - works with a mouse; on touch devices use the status dropdown on each card.
- Follow-up reminders are in-app highlights only (no email/push notification); no file attachments (CV per application) or CSV import/export yet.
- Delete is a hard delete (with a confirmation dialog); there is no undo.
- Frontend has no unit tests; it was verified with UI automation and manual testing.

---

## 7. AI tool usage (Code0)

See [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md).
