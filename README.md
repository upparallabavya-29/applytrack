# ApplyTrack: Job Application Tracker (MERN)

ApplyTrack is a full-stack web app for keeping track of a job search. You log every application in one place, move each one through a clear pipeline (Wishlist → Applied → Interview → Offer / Rejected) in a list or on a drag-and-drop board, set follow-up reminders, see each application's full status history, and follow on a dashboard how your search is going week by week.

Built with **MongoDB, Express.js, React.js and Node.js**.

![Dashboard](docs/screenshots/dashboard-desktop.png)

---

## Contents
- [Assessment requirements checklist](#assessment-requirements-checklist)
1. [The problem](#1-the-problem)
2. [Features](#2-features)
3. [Tech stack](#3-tech-stack)
4. [Architecture](#4-architecture)
5. [Setup and installation](#5-setup-and-installation)
6. [Running the app](#6-running-the-app)
7. [Testing](#7-testing)
8. [Screenshots](#8-screenshots)
9. [AI development experience (Code0)](#9-ai-development-experience-code0)
10. [Known limitations and next steps](#10-known-limitations-and-next-steps)

---

## Assessment requirements checklist

Where each part of the brief is covered:

| Requirement | Where |
| --- | --- |
| Identify a practical problem | [§1 The problem](#1-the-problem) |
| Define the core features and user workflows | [§2 Features](#2-features) |
| Functional frontend with React | [§2](#2-features), [§4 Architecture](#4-architecture) (`client/`), [§8 Screenshots](#8-screenshots) |
| Backend APIs with Node.js and Express | [§4](#4-architecture) (`server/`) and the [API endpoints](#api-endpoints) table (14 endpoints) |
| MongoDB for data storage | [§4 Data model](#data-model): Mongoose schemas, validation, indexes and an aggregation for the dashboard |
| Validation and error handling | [§2 Quality details](#quality-details) and the [status codes](#api-endpoints) |
| Functional and easy to use | [§2](#2-features), [§8](#8-screenshots); loading, empty, error and retry states on every page |
| Structured, clean, maintainable code | [§4 Architecture](#4-architecture): layered API, one folder per component, shared design tokens; ESLint clean |
| Proper API handling and database integration | [§4 Request flow](#request-flow-example-patch-apiapplicationsid); every query is scoped to the signed-in user |
| Testing and debugging | [§7 Testing](#7-testing): 143 automated tests run locally, every workflow checked in the browser, outage tests |
| Known limitations | [§10](#10-known-limitations-and-next-steps) |
| Use of the Code0 AI tool (3–5 tasks) | [§9](#9-ai-development-experience-code0) |
| README: setup and how to run | [§5 Setup](#5-setup-and-installation), [§6 Running](#6-running-the-app) (including troubleshooting) |

---

## 1. The problem

Students and early-career developers often apply to dozens of companies at once and track them in a spreadsheet or not at all. That causes three problems:

- **Lost context:** which role was it, what was the job link, and what happened in the last round?
- **Missed follow-ups:** there's no reminder to check in when a company goes quiet.
- **No overview:** it's hard to see how many applications are active or how often companies reply.

ApplyTrack fixes these with a structured, validated record per application, follow-up dates surfaced on a dashboard, and live statistics.

## 2. Features

### User workflows
| Workflow | What happens |
| --- | --- |
| **Sign up / log in** | Create an account (name, email, password) or log in. The session survives a page refresh and ends on logout, or automatically when the token expires. |
| **Add an application** | Enter company and role (required) plus optional status, job type, location, salary range, applied date, follow-up date, job link and notes. |
| **Browse and find** | Search company, role or location as you type; filter by status; sort by date or company; move through pages. The search, filter, sort and page are kept in the address (for example `/applications?status=interview&page=2`), so a refresh, a bookmark or a shared link opens the same view, and Back/Forward step through it. Invalid values in a link fall back to the defaults. |
| **Update progress** | Change the status straight from the list, drag the card to another column on the **board**, or open the full edit form. Every status change is recorded with its date. |
| **Application details** | Open any application to see everything about it, its notes, and a **timeline** of every status change ("Moved to Interview · 4 days after Applied"). |
| **Delete** | Remove an application after a confirmation dialog. |
| **Dashboard** | See totals, active applications, interviews, offers, response rate, a chart of **applications sent per week** (last 12 weeks), the pipeline by status, upcoming and overdue follow-ups, and recently updated items. Click any item to open it. |
| **Board** | A Kanban view with one column per status and a count on each. Drag a card to change its status, or use the card's menu (works with a keyboard and on touch). The move shows at once and is undone if the save fails. |
| **Account settings** | Change your name, change your password (which signs you out on every other device), or delete your account and all its data after confirming your password. |

### Quality details
- **Validation on both sides.** The client checks instantly for good feedback; the server checks again with the same rules because the client can't be trusted. Errors appear under the matching field.
- **Consistent API errors:** `{ "error": { "message", "details" } }`, with correct HTTP codes (400, 401, 404, 409, 413, 415, 429, 500, 503). If the database is down, the API says so at once (503) and reconnects by itself when it is back.
- **Data isolation:** every database query includes the logged-in user's id. Another user's record returns `404`, so its existence isn't revealed.
- **Security basics:**
  - Passwords are hashed with scrypt and a per-user salt, and are never returned by the API.
  - Logins use JWTs (HS256 only), and the server checks on every request that the account still exists, that the token was issued after the last password change, and that it hasn't been logged out. **Log out** ends the session on the server too, so a copied token stops working.
  - Account changes that need a password (password change, account deletion) are confirmed with it and rate-limited.
  - Login attempts are rate-limited.
  - Unknown body fields are ignored, regex input in search is escaped, and request bodies are capped at 100 KB.
  - Standard security headers are set.
- **UX:**
  - Loading, empty, "no results" and error states, each with a retry.
  - Notifications after actions, search that waits until you stop typing, and the old list kept visible while the next one loads.
  - Clear messages when something is down (the API, the database or the network), requests that give up after 20 seconds instead of loading forever, and forms that can't be submitted twice by accident.
- **Accessibility:**
  - Proper labels, `aria-invalid` and `aria-describedby` on form fields.
  - Focus moves to the first invalid field.
  - Dialogs use the native `<dialog>` element (focus trap and Escape).
  - A skip link, and support for the reduced-motion setting.
- **Responsive design:** tested at 390 px (phone), 768 px (tablet) and 1280 px (desktop). Below 820 px the table turns into cards.
- **Data visualisation without a library:** the weekly chart is plain CSS with clean axis ticks, a hover and keyboard tooltip, and a hidden table for screen readers.
- **Clean, consistent UI:** a white header that marks the current page with a teal underline, a light grey page background with white cards, solid buttons, stat cards with icons, company initials avatars, and status colours that mean the same thing on every page. One accent colour (teal) is used for actions and links; everything else is neutral grey. All of it is plain CSS (no UI or icon library); icons are inline SVG.

## 3. Tech stack

| Layer | Technology | Why |
| --- | --- | --- |
| Database | **MongoDB** (Atlas or local) with **Mongoose 9** | Schemas, validation and indexes for the two collections |
| API | **Node.js 22+** and **Express 5** | Express 5 sends errors from async handlers to the error middleware automatically, so no try/catch boilerplate is needed |
| Auth | **jsonwebtoken** and Node's built-in `crypto.scrypt` | Stateless JWT sessions; password hashing without an extra library |
| Frontend | **React 19** with **Vite 8** | Function components and hooks; Vite for the dev server, proxy and build |
| Styling | Plain **CSS Modules** and global design tokens | Styles scoped per component; one source of truth for colours, spacing and type |
| Testing | Node's built-in **`node:test`** and `fetch` | Integration tests against the real Express app and a real test database, with no extra test frameworks |
| Code quality | ESLint (React Hooks rules), `.editorconfig` | |

On purpose, the app has no UI framework, CSS framework, state library or router library. The app is small enough that a ~40-line History API router (`client/src/router`) and React context cover what's needed. That keeps the project strictly MERN.

## 4. Architecture

```
Browser ──► React (Vite dev server :5173) ──/api proxy──► Express API (:5000) ──► MongoDB
              pages → components → hooks → api/*         routes → middleware → controllers → services → models
```

In production `npm run build` creates `client/dist`, and Express serves it, so one Node process runs the whole app on one port.

### Request flow (example: `PATCH /api/applications/:id`)
1. `routes/application.routes.js` matches the route.
2. `middleware/auth.js` verifies the JWT and loads `req.user`.
3. `middleware/validate.js` checks the `:id` and runs `validators/application.validator.js` on the body.
4. `controllers/application.controller.js` handles the HTTP side and calls the service.
5. `services/application.service.js` loads the record **filtered by owner**, applies the changes and calls `save()`, which runs the schema validation.
6. Any error thrown along the way goes to `middleware/errorHandler.js`, which sends the JSON error response.

### Folder structure
```
applytrack/
├── server/
│   ├── src/
│   │   ├── app.js               # Express app factory (no listen; used by the tests)
│   │   ├── server.js            # Entry point: connect DB, listen, graceful shutdown
│   │   ├── config/              # env.js + loadConfig.js (validated config), db.js (Mongoose connection)
│   │   ├── constants/           # Allowed statuses, job types, sort keys, limits
│   │   ├── models/              # User, Application, RevokedToken (schemas, indexes, status-history hook)
│   │   ├── validators/          # Request validation (pure functions)
│   │   ├── middleware/          # auth, validate, rate limiter, security headers, errors
│   │   ├── services/            # Business logic + database queries
│   │   ├── controllers/         # HTTP handlers (thin)
│   │   ├── routes/              # URL → middleware → controller wiring
│   │   └── utils/               # ApiError, password hashing, JWT, regex escaping
│   ├── scripts/seed.js          # Demo data
│   └── .env.example             # Settings template (copy it to .env)
├── client/
│   ├── src/
│   │   ├── api/                 # httpClient (the only fetch call) + endpoint functions
│   │   ├── components/
│   │   │   ├── ui/              # Reusable: Button, FormField, Modal, Card, Alert, Toast, …
│   │   │   ├── layout/          # AppHeader, AppLayout, AuthLayout, PageHeader, …
│   │   │   ├── applications/    # ApplicationForm, ApplicationList, Filters, StatusSelect, ApplicationTimeline
│   │   │   ├── dashboard/       # StatCard, StatusBreakdown, MiniApplicationList, WeeklyActivityChart
│   │   │   ├── board/           # BoardColumn, BoardCard (drag-and-drop)
│   │   │   └── account/         # ProfileForm, PasswordForm, DeleteAccountCard
│   │   ├── pages/               # Login, Register, Dashboard, Applications, ApplicationDetails, Board, Settings, NotFound
│   │   ├── context/             # AuthProvider, ToastProvider
│   │   ├── hooks/               # useAuth, useForm, useAsyncData, useDebouncedValue, …
│   │   ├── router/              # navigate(), usePathname(), matchRoute() (/:id params), <Link>, <Redirect>
│   │   ├── constants/ utils/    # Shared options, validation, formatting, chart ticks, board moves, URL filters
│   │   └── styles/              # tokens.css, base.css, utilities.css
│   └── vite.config.js           # Dev server, /api proxy and build settings
├── scripts/dev.mjs              # `npm run dev`: starts the API and the React dev server together
└── docs/screenshots/            # The screenshots in this README
```

Each component lives in its own folder with a matching `*.module.css` file, for example `components/ui/Button/Button.jsx` and `Button.module.css`. Components only use design tokens (`var(--space-4)`, `var(--color-primary)`), so the whole look can be changed in `styles/tokens.css`.

### Data model
| Collection | Fields | Indexes |
| --- | --- | --- |
| `users` | name, email (unique, lowercase), passwordHash (hidden by default), tokenVersion (never sent to the client), timestamps | `email` unique |
| `applications` | user (owner), company, role, status, jobType, location, salaryMin, salaryMax, appliedDate, followUpDate, jobUrl, notes, statusHistory (`[{ status, changedAt }]`, written only by the server, latest 50), timestamps | `user`; one per list sort (`user+createdAt+_id`, `user+updatedAt+_id`, `user+appliedDate+_id`, and `user+company+_id` with a case-insensitive collation), so a page reads only its own rows; `user+status`; `user+followUpDate` |
| `revokedtokens` | jti (the id of a logged-out token), expiresAt | `jti` unique; TTL on `expiresAt`, so each entry is deleted when its token would have expired |

### API endpoints
Everything is under `/api` and uses JSON. A success returns `{ "data": … }` (lists also return `"meta"`); an error returns `{ "error": { "message", "details" } }`, where `details` lists field errors. Protected endpoints need `Authorization: Bearer <token>`.

| Endpoint | Protected | What it does |
| --- | --- | --- |
| `GET /api/health` | No | API and database status |
| `POST /api/auth/register` | No | Create an account → `201` with the user and a token |
| `POST /api/auth/login` | No | Log in → the user and a token |
| `POST /api/auth/logout` | Yes | End this session on the server → `204` |
| `GET /api/auth/me` | Yes | The signed-in user |
| `PATCH /api/auth/me` | Yes | Change the name |
| `PATCH /api/auth/me/password` | Yes | Change the password; returns a new token and signs out other sessions |
| `DELETE /api/auth/me` | Yes | Delete the account and all its applications (password required) → `204` |
| `GET /api/applications` | Yes | List, with `page`, `limit` (up to 50), `status`, `search` and `sort` |
| `POST /api/applications` | Yes | Create an application → `201` |
| `GET /api/applications/stats` | Yes | Dashboard numbers: counts by status, response rate, follow-ups, 12-week activity |
| `GET /api/applications/:id` | Yes | One application with its status history |
| `PATCH /api/applications/:id` | Yes | Update any of the fields |
| `DELETE /api/applications/:id` | Yes | Delete an application → `204` |

Status codes: `200`, `201` and `204` for success; `400` invalid input, a malformed id or JSON; `401` a missing, expired or logged-out token, or a wrong login; `404` an unknown route, or an application that doesn't exist or belongs to someone else; `409` an email that is already registered, or two edits at the same moment; `413` a body over 100 KB; `415` a body that isn't UTF-8; `429` too many login, sign-up or password attempts; `500` an unexpected error (details are only logged); `503` the database is unavailable.

## 5. Setup and installation

### Prerequisites
- **Node.js 22.9 or newer** (uses the built-in `--env-file-if-exists` and `--watch` flags). Check with `node -v`.
- **MongoDB**, either:
  - a free **MongoDB Atlas** cluster (copy the "Drivers" connection string and allow your IP under Network Access), or
  - a local **MongoDB Community Server** (`mongodb://127.0.0.1:27017`).

### Install
```bash
git clone https://github.com/upparallabavya-29/applytrack.git
cd applytrack
npm run install:all          # installs server/ and client/ dependencies
```

### Configure
```bash
cp server/.env.example server/.env      # Windows PowerShell: Copy-Item server/.env.example server/.env
```
Then edit `server/.env`:

| Variable | Required | Example / default |
| --- | --- | --- |
| `MONGODB_URI` | yes | `mongodb://127.0.0.1:27017` or your Atlas `mongodb+srv://…` string |
| `JWT_SECRET` | yes | a long random string: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `MONGODB_DB_NAME` | no | `applytrack` |
| `MONGODB_TEST_DB_NAME` | no | `applytrack_test` (must end in `_test`; the tests refuse anything else) |
| `PORT` | no | `5000` |
| `JWT_EXPIRES_IN` | no | `1d` (seconds such as `3600`, or a duration such as `15m`, `12h`, `7d`) |
| `AUTH_RATE_LIMIT_MAX` | no | `20` attempts per 15 minutes per IP |
| `NODE_ENV` | no | `development`; use `production` when deployed on HTTPS (it adds the `Strict-Transport-Security` header) |
| `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` | only for `npm run seed` | your own demo values |
| `SEED_USER_NAME` | no | `Demo User` |

`.env` is git-ignored. No real credentials are committed to this repository.

### Using MongoDB Atlas
1. In [MongoDB Atlas](https://cloud.mongodb.com), create a project and a **Free** cluster. The deploy page may pre-select a paid tier, so pick *Free* and check that the price reads $0.
2. **Database Access** → add a database user with a password. A password of letters and numbers is simplest; other characters must be URL-encoded in the connection string (`@` as `%40`, `:` as `%3A`, `/` as `%2F`, `?` as `%3F`, `#` as `%23`, `%` as `%25`).
3. **Network Access** → add your current IP address. Avoid `0.0.0.0/0`, which lets the whole internet try to connect. If your internet IP changes later, add the new one.
4. **Connect** → **Drivers** → copy the `mongodb+srv://…` string into `MONGODB_URI` in `server/.env`, and replace `<db_password>` (including the `<` and `>`) with the password. The string needs no database name: the app uses `MONGODB_DB_NAME`.
5. Run `npm run dev`: http://localhost:5000/api/health should say `"database":"connected"`. On first start the API creates its collections and indexes.

If the placeholder is still there, the `< >` were kept, or a character isn't encoded, the API stops at start-up and names the mistake, without printing the password. The tests use the same MongoDB server, but always on the separate `_test` database (`MONGODB_TEST_DB_NAME`).

## 6. Running the app

### Development (one command)
Make sure MongoDB is running (or that `MONGODB_URI` points to Atlas), then:
```bash
npm run dev            # API on http://localhost:5000 + React on http://localhost:5173; Ctrl+C stops both
```
Open **http://localhost:5173** and create an account. The React dev server forwards `/api` to the API, so **both must run**: `npm run dev` starts them together, and if either one stops, it stops the other too.

Prefer two terminals? `npm run dev:server` (API, restarts on file changes) and `npm run dev:client` (React) do the same thing separately.

Optional demo data: set `SEED_USER_EMAIL` and `SEED_USER_PASSWORD` in `server/.env`, then:
```bash
npm run seed           # creates or resets that demo user with 8 sample applications
```

### Production-style (one process)
```bash
npm run build          # builds client/dist
npm start              # Express serves the API and the built React app on http://localhost:5000
```

### Useful scripts
| Command (from repo root) | Does |
| --- | --- |
| `npm run install:all` | Installs the server and client dependencies |
| `npm run dev` | API and React dev server together (development) |
| `npm run dev:server` / `npm run dev:client` | The API or the React dev server on its own |
| `npm run seed` | Creates or resets the demo user from `SEED_USER_*` with 8 sample applications |
| `npm run lint` | ESLint on the client |
| `npm run build` | Production build of the client |
| `npm start` | Express serves the API and the built client on one port |

### Troubleshooting
| What you see | Why | What to do |
| --- | --- | --- |
| "The ApplyTrack API is not running…" (development) | Only the React dev server is running, so `/api` has nowhere to go | Run `npm run dev` (or `npm run dev:server` in a second terminal), then click **Try again** |
| "Cannot reach the ApplyTrack server…" | The browser can't connect to the server that served the page: it was stopped (for example, `npm start` was closed while the page stayed open) or the network is down | Start the server again, then click **Try again** (no reload needed) |
| "The database is not available right now…" | The API is running but can't reach MongoDB | Start MongoDB, or check `MONGODB_URI` and Atlas *Network Access*. The API reconnects by itself (a few seconds to about half a minute); then click **Try again** |
| `[db] Could not connect to MongoDB` when the API starts | Same as above, at start-up | Same fix, then start the API again. For Atlas, also check the user name and password, and that *Network Access* lists your current IP |
| `MONGODB_URI still contains the password placeholder…` or `MONGODB_URI cannot be used: …` when the API starts | The Atlas string in `server/.env` still has `<db_password>`, kept its `< >`, or has a password character that isn't URL-encoded | Fix that line as the message says (see *Using MongoDB Atlas* in section 5). In development the API restarts by itself when you save `server/.env` |
| `[api] Port 5000 is already in use` | Another copy of the API is already running | Stop it, or set another `PORT` in `server/.env` (and `API_PROXY_TARGET=http://localhost:<port>` in `client/.env`) |
| "Your session has expired…", "Your password was changed…" or "Account not found…" on the login page | The saved login is no longer valid: it expired, the password was changed on another device, or the account was deleted | Log in again |

## 7. Testing

The automated tests use Node's built-in `node:test` and were run locally during development. The test files are not part of this repository.

**Latest local run: 143 / 143 passing** (94 server + 49 client; the API tests use a separate database ending in `_test`), ESLint clean, production build OK.

- **Server (94 tests):** unit tests for the configuration checks (missing variables, a short secret, the Atlas password placeholder and encoding), the validators, password hashing, regex escaping, the rate limiter, error mapping and the API's answers while the database is down. API integration tests start the real Express app on a random port and call it over HTTP, against a separate database ending in `_test`.
  - Covered: register, login, logout (the token stops working, other devices stay signed in) and `/me`; expired, forged, garbage and wrong-algorithm tokens; profile update, password change (old tokens stop working) and account deletion; status history (recorded, capped, read-only); duplicate emails; every validation rule; the owner-only rule across two users; search (including regex characters), filters, sorting (applications without an applied date last) and pages; partial updates (including the salary-range check against stored data); delete; dashboard statistics, including the user's own date for overdue and the 12-week activity; malformed JSON; unknown routes; security headers.
- **Client (49 tests):** form validation (matching the server rules), the HTTP client (timeouts, an unreachable server, error messages, a late 401 from an old session), date, number, salary and form-conversion helpers, route matching, chart axis ticks, board moves, and reading and writing the list's URL filters (invalid values fall back to the defaults).
- **In the browser:** every workflow (sign-up, add, edit, delete, search, filter, sort, board moves, dashboard numbers, settings, logout, account deletion) was run in Chrome and Edge at phone, tablet and desktop widths and checked against the database. Database and API outages were tested too: the app shows a clear message and recovers with **Try again**. The URL filters have 45 scripted browser checks of their own (shared links, refresh, Back/Forward, invalid links, typing, adding and deleting); see [§9](#9-ai-development-experience-code0).
- **Accessibility:** axe-core reports no WCAG 2.2 A/AA violations on any page or dialog.

## 8. Screenshots

| | |
| --- | --- |
| ![Login](docs/screenshots/login-desktop.png) | ![Applications list](docs/screenshots/applications-desktop.png) |
| Login with validation | Applications: search, filter, sort, inline status |
| ![Add application](docs/screenshots/add-application-modal.png) | ![Sign up validation](docs/screenshots/register-validation.png) |
| Add/edit dialog with field errors | Sign-up with validation |
| ![Board](docs/screenshots/board-desktop.png) | ![Application details](docs/screenshots/details-desktop.png) |
| Board: drag cards between status columns | Details with the status timeline |
| ![Account settings](docs/screenshots/settings-desktop.png) | ![Mobile board](docs/screenshots/board-mobile.png) |
| Account settings | Phone: board columns snap-scroll |
| ![Mobile dashboard](docs/screenshots/dashboard-mobile.png) | ![Mobile list](docs/screenshots/applications-mobile.png) |
| Phone: dashboard | Phone: list rows become cards |

Tablet layout: [docs/screenshots/applications-tablet.png](docs/screenshots/applications-tablet.png)

## 9. AI development experience (Code0)

**Tool:** the [CodeZero AI IDE](https://marketplace.visualstudio.com/items?itemName=frigga.code0) extension for VS Code (`frigga.code0` v2.3.2), connected to OpenRouter with free models. Code0 asks first: it writes a plan, waits for approval, builds on a new branch and commits each task with a `Co-authored-by: Code-Zero` line, so its work is marked in the Git history. It also adds a short note per approved plan in [`.code0/tasks/`](.code0/tasks).

*Task 1 is below. More tasks will be added here as they are done.*

### Task 1: keep the list's filters and page in the URL

| | |
| --- | --- |
| **When** | 13–14 Dec 2026 |
| **Model** | OpenRouter "Auto (free)"; Google Gemma 4 26B for the fix round |
| **Asked for** | Keep the Applications list's search, status, sort and page in the address (`/applications?status=interview&page=2`), so a refresh or a shared link opens the same view. Invalid values fall back to the defaults, and defaults are left out of the URL. Typing a search must not add a history entry per key. Use only the app's own router, with no new library. Show the plan before editing. |
| **Code0's commits** | `607a2da`: new [`client/src/utils/urlFilters.js`](client/src/utils/urlFilters.js) (reads and builds the query string), with 12 unit tests · `6103a85`: the Applications page reads and writes the URL · `fe5f620`: the fixes from the review below |

**What happened**
1. **Plan review.** Code0's first plan missed four things:
   - it passed empty or relative paths to the router;
   - it added history entries for automatic corrections instead of replacing the current one;
   - it ignored the API's limits on page number and search length;
   - it trimmed the search box while the user was typing in it.

   I asked for a revised plan, which covered all four, and approved it.
2. **Build.** Code0 built it in two tasks on the branch `code0/keep-filters-in-url`. The free model stopped twice in the middle of the second task without editing anything; running the task again worked.
3. **Review.** Shared links, refresh, invalid values and search typing all worked. Four problems remained:
   - **Next and Previous didn't change the URL,** so a refresh went back to page 1, and Back didn't step through pages.
   - **Changing the sort, status or search from page 3 stayed on page 3.**
   - **Adding an application, or deleting the last one on a page,** changed the page without updating the URL.
   - **The page-number correction called the router during render.**
4. **Fix round.** I sent Code0 the four problems, and it fixed them in five edits. One suggestion in the fix request (move the correction into a `useEffect`) broke ESLint (`react-hooks/set-state-in-effect`). Code0 ran the linter, saw the error and fixed it its own way: the effect now only corrects the URL, and the page's existing URL listener updates the list.
5. **Commit.** When asked to commit, the free model failed with a provider error. I committed Code0's change myself, with Code0 as co-author.

**How it was checked.** All checks ran on a separate copy of the app with a throwaway database:

| Check | Before Code0 | Code0's first version | After the fixes |
| --- | --- | --- | --- |
| URL checks in the browser (scripted, headless Edge) | 17 / 38 | 36 / 41 | **45 / 45** |
| Existing end-to-end checks of every workflow | 65 / 65 | 65 / 65 | **65 / 65**, no console errors |
| Client unit tests | 37 | 49 | **49** |
| Server tests | 94 | 94 | **94** |
| ESLint · production build · new dependencies | clean · OK · none | clean · OK · none | **clean · OK · none** |

The URL checks cover:
- shared links and refresh;
- invalid links such as `?status=banana&page=-3`;
- values over the API's limits;
- a page number past the end;
- Next, Back and Forward;
- typing a search;
- the status and sort menus;
- clearing filters;
- adding and deleting;
- the other pages staying unaffected.

**Result:** accepted after the fix round.
- **What the checks showed:** unit tests and ESLint passed on Code0's first version while pagination was still broken. Only the browser checks found it.
- **Still open (cosmetic):** changing the status or sort copies the search box's raw text into the URL, so a trailing space shows as `%20`. The list itself is unaffected.

## 10. Known limitations and next steps

- **Token storage:** the JWT is kept in `localStorage` so sessions survive a refresh. Any script on the page can read it; a strict Content-Security-Policy limits that risk. Logging out revokes the token on the server; if the logout request can't reach the server (offline), that token stays valid until it expires (`JWT_EXPIRES_IN`, default 1 day). A production version should use an `httpOnly`, `SameSite` cookie with CSRF protection, plus short-lived tokens with refresh tokens.
- **Rate limiting** is in memory and keyed by IP address: counts reset on restart and aren't shared between multiple server instances. `trust proxy` is set for a proxy on the same machine only; behind a hosting platform's proxy it must be configured, or all users would share one limit. In production it should use a shared store such as Redis.
- **Password hashing** uses Node's scrypt with its default cost (N = 2^14). Raising it would need the parameters stored with each hash so existing passwords keep working.
- **No password reset or email verification** (that would need an email service).
- **Dates are calendar days stored as UTC midnight.** The client sends its own date for the overdue count, and the server accepts it only within a day of its own UTC date. Weeks in the chart are Monday to Sunday.
- **Board** shows up to 50 cards per column (the API's page size) and links to the list for the rest. Cards keep the newest-first order; there's no manual ordering inside a column. A completely full board (250 cards) takes about half a second to lay out on a mid-range laptop; the dashboard and list stay fast.
- **Sorting:** every list sort has a matching index, so a page reads only its own rows (2–11 ms with 1,051 records). The one exception is "Applied date (earliest)", which puts applications without a date last and so sorts in memory (about 25 ms for 1,000 records).
- **Search** uses a case-insensitive regex, which is fine for one person's data. For large data sets a MongoDB text or Atlas Search index would scale better.
- **Outages:** if MongoDB goes down, the API keeps running, answers at once with a clear 503, and reconnects by itself once the database is back (6–25 seconds in testing). A request that gets no answer gives up after 20 seconds. Pages keep the data they already show and offer **Try again**; they don't retry by themselves.
- **Client tests** cover the logic helpers and the HTTP client. There are no automated React component tests; the UI was checked in the browser with scripted walk-throughs and by hand. Adding Vitest + Testing Library and Playwright would be the next step.
- **Possible features:** the board's "+N more in the list" link could open the list already filtered to that column (the list now reads its filters from the URL), CSV export, interview rounds, contacts per application, file attachments (CV per application), and a dark theme (the design tokens make it straightforward).

## License

MIT
