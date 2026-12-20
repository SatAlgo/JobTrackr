# JobTrackr - MERN Job Application Tracker

A small full-stack app that solves a real problem: **keeping track of job applications** once a search grows past what a spreadsheet handles well. Users sign in, log every application (company, role, link, salary, notes), move it through a pipeline (Wishlist → Applied → Interviewing → Offer / Rejected) and see honest stats about their search.

**Live demo:** https://freshersjobtrackr.vercel.app
**API health check:** https://jobtrackr-oeay.onrender.com/api/health
*(The API runs on a free Render instance, so the first request after a period of inactivity can take about 30 seconds.)*

**Stack:** MongoDB · Express.js · React · Node.js (+ Mongoose, Zod, Clerk for sign-in, Tailwind / shadcn UI).

---

## Screenshots

| Kanban board | Application details |
|---|---|
| ![Board](docs/screenshots/board.png) | ![Details](docs/screenshots/details.png) |

| Dashboard stats | Landing page |
|---|---|
| ![Stats](docs/screenshots/stats.png) | ![Landing](docs/screenshots/landing.png) |

---

## 1. Problem and core workflows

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

## 2. Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB (Mongoose ODM, MongoDB Atlas in production) |
| Backend | Node.js, Express 4, Zod (validation), jose (JWT verification), Helmet, CORS, Morgan |
| Frontend | React 19, React Router, Axios, Tailwind CSS, shadcn/ui (Radix UI), Sonner (toasts) |
| Auth | Clerk (hosted sign-in; the API verifies Clerk session JWTs) |
| Testing | Node's built-in `node:test` + Supertest against a real MongoDB |
| Hosting | Vercel (frontend), Render (API) |
| AI tooling | Code0 (CodeZero) VS Code extension |

---

## 3. Architecture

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
- **Explicit CORS allow-list** driven by the `CORS_ORIGINS` environment variable, so only the deployed frontend (and localhost in development) can call the API from a browser.

---

## 4. API reference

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

## 5. Setup and running locally

Requirements: Node 18+, Yarn, MongoDB running locally (or an Atlas connection string), and a free Clerk application for sign-in.

```bash
# 1. clone
git clone https://github.com/SatAlgo/JobTrackr.git
cd JobTrackr

# 2. backend
cd backend
cp .env.example .env         # fill in values (see below)
yarn install
yarn dev                     # http://localhost:8002 (EXPRESS_PORT)
yarn test                    # 21 integration tests against MONGO_URL (db: jobtrackr_test)

# 3. frontend (new terminal)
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

`CORS_ORIGINS` is a comma-separated list of allowed browser origins. Each value must include the scheme and have no trailing slash, e.g. `http://localhost:3000,https://freshersjobtrackr.vercel.app`.

---

## 6. Deployment

| Part | Host | Notes |
|---|---|---|
| Frontend | Vercel | root directory `frontend`, build command `yarn build`, env `REACT_APP_BACKEND_URL=https://jobtrackr-oeay.onrender.com` |
| API | Render (web service) | root directory `backend`, build `yarn install`, start `yarn start`; env vars as in `.env.example` with `CORS_ORIGINS=https://freshersjobtrackr.vercel.app` |
| Database | MongoDB Atlas | connection string in `MONGO_URL` |

---

## 7. Testing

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

**Manual** - the main UI flows were exercised in the browser on the deployed site: sign-up and sign-in, create, drag between columns, edit, delete, filters and table view.

### Issues found and fixed during development
1. **Jest hung on every Mongo connection** in the development container (driver + Jest sandbox issue). Switched to Node's built-in `node:test` runner - zero extra dependencies, tests run in under a second.
2. **Duplicate timeline entries:** re-selecting the *same* status must not add a duplicate entry - the service only appends on a real change (regression test included).
3. **Regex characters in search:** input such as `.*` would match everything if passed raw - input is now escaped (regression test included).
4. **CORS failure after deployment:** the Vercel frontend could not load `/api/clerk/config` ("No 'Access-Control-Allow-Origin' header"), so sign-in was unavailable. I reproduced it with `curl -i -H "Origin: ..."`, saw the response had no CORS header, and traced it to `CORS_ORIGINS` on Render missing the `https://` scheme, so the origin never matched the allow-list. After correcting the value and redeploying, the same `curl` returned the expected `access-control-allow-origin` header.
5. **Helmet cross-origin policy:** Helmet's default `Cross-Origin-Resource-Policy: same-origin` is too strict for an API consumed by a separate frontend origin, so it is set to `cross-origin`.

---

## 8. Known limitations

- Free-tier hosting: the Render API sleeps when idle, so the first load can be slow.
- Board/table load at most 100 applications at once (the API supports pagination; UI pagination is not built yet).
- Drag-and-drop uses the native HTML5 API - works with a mouse; on touch devices use the status dropdown on each card.
- Follow-up reminders are in-app highlights only (no email/push notification); no file attachments (CV per application) or CSV import/export yet.
- Delete is a hard delete (with a confirmation dialog); there is no undo.
- Frontend has no unit tests; it was verified manually in the browser.
- Clerk runs with development (test) keys.

---

## 9. AI development experience (Code0)

I used the **Code0 (CodeZero) VS Code extension** as an engineering assistant on this repository. CodeZero indexes the repository into a code graph and gives its chat that context, which made it useful for understanding the structure, reviewing code and checking changes before they were committed. Its chat can delegate to specialist agents (PR Reviewer, Security Reviewer, Bug Hunter, Test Writer), and I used several of them.

My rule was to treat every suggestion as a proposal. I read the code it pointed to, ran the automated tests (`yarn test`), and tried the behaviour myself with `curl` or in the browser before keeping anything.

### Tasks where I used Code0

**1. Understanding the request flow (codebase exploration).**
I asked Code0 to explain how `POST /api/applications` travels from the route to MongoDB and back, and to point out layering or error-handling problems. I then traced the chain myself in `routes/application.routes.js`, `middleware/validate.js` and `middleware/errorHandler.js`, confirming that validated data is stored on `req.valid`, that ownership is enforced through `userId` in the service queries, and that every error ends in the single error handler. This is what the architecture section above is based on.

**2. Reviewing validation against the data model.**
I asked Code0 to compare the Zod schemas in `validators/application.validator.js` with the Mongoose schema in `models/Application.js` and look for fields, limits or edge cases (empty strings, dates, URLs, unknown keys) that were inconsistent. I checked each point by sending requests with `curl` (an invalid `status`, a bad `jobUrl`, an extra `userId` field) and confirmed the API answers `400 VALIDATION_ERROR` with a field-level `details` array.

**3. Extending the integration tests.**
I asked the Test Writer specialist for additional supertest cases focused on authorization (user A vs user B), pagination limits and error responses. I read every suggested test before accepting it, then ran `yarn test` and checked that the multi-user isolation tests really fail when the `userId` filter is removed from a service query, so the tests protect against a real regression and do not just pass trivially.

**4. Reviewing the final change before publishing.**
Before pushing the cleanup commit (removing hosting-platform leftovers and branding, updating the README), I asked the PR Reviewer specialist to review the diff for breakage and missing pieces. I confirmed independently that the production frontend build still succeeds and that the deployed API still returns the correct CORS header for the Vercel origin.

**5. Security check before making the repository public.**
I asked the Security Reviewer specialist to look for committed secrets, unsafe defaults and risky dependencies. I verified the result myself by checking that no `.env` file is tracked by Git (only `.env.example`, which contains placeholders), that the Clerk secret key is only configured as an environment variable on Render, and that the only key present in the frontend is Clerk's publishable key, which is designed to be public.

### Reflection
Code0 saved the most time on orientation and review: seeing how the layers connect, and getting a second pair of eyes on validation and tests, was faster than reading every file cold. Its suggestions were a starting point, not a verdict - the checks that mattered (the failing-on-purpose tests, the `curl` requests, the production build, the CORS header check) were ones I ran and read myself, which is also why I can explain each part of the implementation.
