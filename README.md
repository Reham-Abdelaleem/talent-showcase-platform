# Sprints Talent Showcase

A talent matching MVP that lets employer partners search Sprints graduates by skill, review their profiles and capstone projects, update candidate availability, and request interviews.

**Stack:** Node.js · Express 5 · MongoDB (Mongoose 9) · React 19 (functional components and hooks) · Vite · React Router 7

## Business problem

Sprints shares graduate profiles with employers through manual emails and static spreadsheets. That process does not scale as cohorts grow. This platform gives employers a self-service portal for discovering and comparing candidates.

## Main features

- **Skill-based search:** filter by required skills, matching all or any of them, with match percentage and missing skills per candidate.
- **Filters:** track, availability, and minimum AI grader score. Filters live in the URL, so they survive reloads and can be shared.
- **Dashboard summary:** total learners, learners available now, projects, and interview requests.
- **Learner profile:** scores, skills, capstone projects, and an internal availability control.
- **Interview requests:** a validated form that stores the request in MongoDB and shows success or failure.
- **Employer profiles:** saved on the server. Each browser picks which profile to use for interview requests.
- **Synthetic-data labelling:** generated records are flagged and tagged "sample data" in the UI.

## Architecture

Three tiers, with a strict separation of concerns:

```
Browser (React SPA, port 5173)  ──/api──▶  Express API (port 4000)  ──▶  MongoDB
  pages → templates → organisms              routes → services           models
        → molecules → atoms                   → utils (pure logic)
```

- **Presentation (`client/`):** React SPA, built with Atomic Design (`atoms`, `molecules`, `organisms`, `templates`, `pages`). Pages own data fetching. Components receive props.
- **Business and data (`server/`):** Express routes call services. Services use Mongoose models. Matching and validation logic lives in pure utilities, which are unit-tested without a database.
- **Matching:** MongoDB prefilters by skill, track, status, and score. JavaScript then scores each candidate with `reduce`, filters with `filter`, and ranks with `sort`.
- **Ingestion:** the seed script normalizes legacy CSV rows and never throws on bad data. Missing scores become `null`, unknown availability becomes "Not Available", and rows without an ID are rejected and reported.

## Folder structure

```
talent-showcase/
├── client/                          React SPA
│   ├── index.html
│   ├── vite.config.js               dev server on 5173, proxies /api to 4000
│   └── src/
│       ├── api/client.js            fetch wrapper with abort support
│       ├── components/
│       │   ├── atoms/               Button, Badge, Chip, Alert
│       │   ├── molecules/           FormField, RadioGroup, StatusBadge, MatchBadge,
│       │   │                        SkillChips, Stat, StatCard, Pagination
│       │   ├── organisms/           SiteHeader, SearchPanel, LearnerCard, LearnerResults,
│       │   │                        LearnerProfileHeader, ProjectList, InterviewRequestForm,
│       │   │                        DashboardStats, EmployerSettingsForm
│       │   └── templates/           AppTemplate, SidebarTemplate, DetailTemplate
│       ├── hooks/useAsync.js        data fetching with cancellation
│       ├── pages/                   Dashboard, LearnerDetail, Settings, NotFound
│       └── utils/                   query strings, formatting, employer profile storage
├── server/                          Express API
│   ├── src/
│   │   ├── config/                  env loader, constants, database connection
│   │   ├── middleware/              request logger, JSON guard, error handler
│   │   ├── models/                  Learner, Project, InterviewRequest
│   │   ├── routes/                  learners, interview requests, stats, meta and health
│   │   ├── services/                learner, interview, and stats services
│   │   ├── utils/                   matching, normalizer, validators, ApiError
│   │   ├── app.js                   Express app factory (services can be injected)
│   │   └── server.js                entry point
│   ├── scripts/
│   │   ├── seed.js                  CSV import and synthetic padding
│   │   └── lib/syntheticDataset.js  deterministic generator
│   ├── tests/                       node:test suites
│   └── .env.example
├── data/legacy_learners_data.csv    legacy learner export (30 real rows)                 recording guide and timed script
├── presentation/
│   ├── Talent_Showcase_Final_Presentation.pptx   10 slides
│   └── Talent_Showcase_Final_Presentation.pdf    same deck as PDF
└── docs/
    ├── Talent_Showcase_Technical_Handover_Report.pdf
    ├── AUDIT_REPORT.md              requirements coverage and blockers
    ├── CHANGELOG.md
    └── screenshots/                 PNG captures used in this README and the deck
```

## Prerequisites

- Node.js 20 or later, and npm
- MongoDB 6 or later, either:
  - a local installation (MongoDB Community Server), or
  - Docker, using the optional command below

## Installation and setup

```bash
# 1. Start MongoDB (choose one)
docker run -d -p 27017:27017 --name mongo mongo:7        # optional, needs Docker
# or start your local MongoDB service

# 2. Backend
cd server
cp .env.example .env          # edit MONGODB_URI if needed
npm install
npm run seed                  # import data and pad to 500 learners
npm start                     # API on http://localhost:4000

# 3. Frontend (second terminal)
cd client
npm install
npm run dev                   # app on http://localhost:5173
```

Open `http://localhost:5173`.

### Run only the backend

The API needs MongoDB. The seed is needed once, so the data is there.

```bash
cd server
cp .env.example .env          # optional: change MONGODB_URI or PORT
npm install
npm run seed                  # first time only
npm start                     # http://localhost:4000
```

Check it:

```bash
curl http://localhost:4000/api/health      # database should report connected
curl http://localhost:4000/api/stats       # totalLearners should be 500
```

Run the tests without a database: `cd server && npm test` (45 tests).

### Run only the frontend

The frontend calls `/api`, so the backend must be running on port 4000. Vite forwards `/api` to it.

```bash
cd client
npm install
npm run dev                   # http://localhost:5173
```

If the API runs on another port, set it before starting Vite:

```bash
VITE_API_TARGET=http://localhost:5000 npm run dev
```

The frontend has no database of its own. Without the backend, the pages show an error message.

### Run as one app (production mode)

The server can serve the built React app, so one port is enough:

```bash
cd client && npm install && npm run build      # creates client/dist
cd ../server && npm install && npm start       # open http://localhost:4000
```

### Common problems

| Symptom | Cause | Fix |
|---|---|---|
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running | Start MongoDB (Docker command above) and run the seed again |
| `No route for GET /api/stats` | An old copy of the server is running | Stop it, copy the current `server/src`, and run `npm start` again |
| The frontend shows "could not load" | The backend is not running on port 4000 | Start the backend first |
| `npm ci` fails on Render build | `NODE_ENV=production` skips devDependencies | Use `npm --prefix client ci --include=dev` (already in `render.yaml`) |
| Dashboard shows 0 learners | The seed has not run against this database | Run `npm run seed` in `server/` |

## Environment variables

Set in `server/.env` (copy from `server/.env.example`). Real environment variables override the file.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/sprints_talent` | Database connection string |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `SEED_TARGET` | `500` | Total learners after seeding |
| `NODE_ENV` | `development` | Runtime mode |
| `CLIENT_DIST_DIR` | `client/dist` | Built React app that the server serves in production |

Never commit `.env`. It is listed in `.gitignore`.

## Database setup and seeding

Collections: `learners`, `projects`, `interview_requests`.

`npm run seed` (in `server/`):
- **Inserts or updates:** upserts learners by `learner_id` and projects by `project_id`. Re-running is safe and does not duplicate records.
- **Synthetic padding:** adds generated learners and projects until `SEED_TARGET` is reached. All generated records have `is_synthetic: true`. Synthetic projects have `repo_url: null`.
- **Does not delete data,** unless you pass `--reset`.
- **`npm run seed -- --reset`:** clears `learners` and `projects` first. It does **not** touch `interview_requests`.
- **Rejected rows:** bad rows are reported with their line number and skipped. The import does not stop.

## Running the application

| Command | Where | What it does |
|---|---|---|
| `npm start` | `server/` | Starts the API on port 4000 |
| `npm run dev` | `server/` | Starts the API and restarts on file changes |
| `npm run dev` | `client/` | Starts the Vite dev server on port 5173 |
| `npm run build` | `client/` | Builds the production bundle into `client/dist` |

## API documentation

Base path: `/api`. All request and response bodies are JSON.

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Server status and database connection state |
| GET | `/api/meta` | Tracks, availability statuses, and skills for filter controls |
| GET | `/api/stats` | Dashboard counts: total learners, available learners, projects, interview requests |
| GET | `/api/learners` | Search. Query: `skills` (comma list), `mode` (`all` or `any`), `track`, `status`, `minScore` (0–100), `page`, `limit` (max 50) |
| GET | `/api/learners/:learnerId` | One learner with their projects |
| PUT | `/api/learners/:learnerId/status` | Update availability. Body: `{ "availability_status": "Employed" }` |
| GET | `/api/employers` | Saved employer profiles (newest first, max 50) |
| GET | `/api/employers/:id` | One employer profile |
| POST | `/api/employers` | Create a profile. Body: `name`, `email`, `company` |
| POST | `/api/interview-requests` | Create an interview request. Body: `learner_id`, `employer_name`, `employer_email`, `company`, optional `message` (max 1000) and `preferred_window` (max 200) |

**Search response:**

```json
{
  "items": [{ "learner_id": "LRN-1001", "full_name": "...", "matchPercent": 100,
              "matchedSkills": ["react"], "missingSkills": [] }],
  "total": 500, "page": 1, "limit": 12, "totalPages": 42
}
```

**Errors** share one shape: `{ "error": { "message": "...", "details": ... } }`.

| Status | When |
|---|---|
| 400 | Invalid query parameters, invalid JSON, or invalid body fields (details list each field) |
| 404 | Unknown learner or route |
| 413 | Request body too large |
| 415 | Write request without `application/json` |
| 422 | Database validation failed |
| 500 | Unexpected error (details are logged on the server, not returned) |

## Testing

```bash
cd server
npm test        # 45 tests: matching, normalizer, validators, synthetic generator, HTTP contract
cd ../client
npm run build   # production build
```

The HTTP tests use stub services, so they run without a database. Live database behaviour is covered only by the manual steps below.

**Manual check with a live database:**
1. Run `npm run seed` and confirm the summary (30 real, 470 synthetic, 0 rejected).
2. Open `http://localhost:5173`, filter by skills, and confirm the counts.
3. Send an interview request and confirm the "Interview requests" count goes up after a refresh.

## Deployment (one URL for the app and the API)

The server serves the built React app from `client/dist`, so one deployed service gives you one link.

**1. MongoDB Atlas (free cluster)**
- Create a cluster, then a database user with a password.
- Under **Network Access**, allow `0.0.0.0/0` (Render's addresses change).
- Copy the connection string. Replace `<password>` with your password.

**2. Seed the Atlas database (once, from your computer)**
```bash
cd server
# in server/.env, set MONGODB_URI to the Atlas string, then:
npm run seed
```
Keep the real connection string out of Git. `.env` is ignored.

**3. Render (free web service)**
- Push the repository to GitHub.
- In Render, choose **New > Blueprint**, select the repository, and apply `render.yaml`.
- In the service's **Environment** tab, set `MONGODB_URI` to the Atlas string.
- Wait for the first deploy. Open the service URL, then `/api/health`. It should show `database: connected`.

Notes:
- The free plan sleeps after inactivity, so the first request can take 30–60 seconds.
- Each push to the connected branch redeploys automatically.

## Screenshots

These captures were taken from the built UI. The API was mocked, using data produced by the same seed generator the app uses: 500 learners (30 from the legacy CSV, 470 synthetic), 294 available, 739 projects, and 0 interview requests. They are not from a live database. Replace them with captures from the deployed app once it runs against the seeded database.

| File | Device | What it shows |
|---|---|---|
| `01-dashboard.png` | Desktop | Summary cards (500 total, 294 available, 739 projects, 0 interview requests), filters, and the first page of graduates |
| `02-skill-search.png` | Desktop | Search for React and Node.js: 14 matching learners with match percentages and missing skills |
| `03-learner-profile.png` | Desktop | Profile of LRN-1001 with scores, skills, projects, and the interview request form |
| `04-employer-settings.png` | Desktop | Saved employer profiles, the "Use this profile" action, and the form to add a profile |
| `05-mobile-dashboard.png` | Mobile (390 px) | The dashboard on a phone-width screen |
| `06-mobile-profile.png` | Mobile (390 px) | A learner profile on a phone-width screen |

**Dashboard (desktop)**

![Dashboard with summary cards and filters](docs/screenshots/01-dashboard.png)

**Skill search results (desktop)**

![Skill search with match percentages](docs/screenshots/02-skill-search.png)

**Learner profile (desktop)**

![Learner profile with projects and interview request form](docs/screenshots/03-learner-profile.png)

**Employer settings (desktop)**

![Employer settings with saved profiles](docs/screenshots/04-employer-settings.png)

**Dashboard (mobile)**

<img src="docs/screenshots/05-mobile-dashboard.png" alt="Dashboard on a phone-width screen" width="300">

**Learner profile (mobile)**

<img src="docs/screenshots/06-mobile-profile.png" alt="Learner profile on a phone-width screen" width="300">

## Documentation

- [Technical handover report (PDF, 7 pages)](docs/Talent_Showcase_Technical_Handover_Report.pdf): architecture, schema, API, testing, screens, and remaining items. It lives in `docs/`.
- [Final presentation (PPTX, 10 slides)](presentation/Talent_Showcase_Final_Presentation.pptx) and [PDF](presentation/Talent_Showcase_Final_Presentation.pdf). They live in `presentation/`.
- [Screenshots](docs/screenshots/): six PNG captures used above and in the deck.
- [Demo recording guide](demo/README.md): timed script for the 3–5 minute recording.
- [Audit report](docs/AUDIT_REPORT.md) and [changelog](docs/CHANGELOG.md).

## Limitations

- **No authentication or employer accounts.** Employer identity is entered per request. Production use needs login and role checks.
- **No login.** Employer profiles are stored on the server, but any browser can see and pick any profile.
- **Interview requests are stored but not sent anywhere.** There are no notifications or calendar booking.
- **Matching runs in memory** after the MongoDB prefilter. This suits a few thousand candidates, not much more.
- **Most of the data is synthetic.** Only 30 learners come from the legacy CSV (470 of 500 are generated). The CSV has no projects, so the seed generates 1–2 sample projects for every learner, including the 30 real ones. All projects are labelled as sample data and have no repository links.
- **Performance targets are not yet measured on a live database.** The 300 ms target needs to be measured with `npm start` and a seeded MongoDB.

## Future improvements

- Employer authentication and roles.
- Interview request status workflow (accept or decline) and notifications.
- Server-side ranking pipeline for larger candidate pools.
- A benchmark script that records response times on a live database.
