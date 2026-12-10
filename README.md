# Sprints Talent Showcase

A talent matchmaking MVP that lets employer partners filter Sprints graduates by skill, review their profiles and capstone projects, and request interviews.

Stack: Node.js, Express 5, MongoDB (Mongoose 9), React 19 (functional components and hooks), Vite.

## Repository layout

```
talent-showcase/
├── data/legacy_learners_data.csv   Legacy learner export (30 real rows)
├── server/                         Business and data tier (Express + MongoDB)
│   ├── src/config, models, routes, services, middleware, utils
│   ├── scripts/seed.js             CSV import and synthetic padding
│   └── tests/                      node:test suites (33 tests)
└── client/                         Presentation tier (React SPA)
    └── src/api, hooks, components, pages, utils
```

## Setup

Requirements: Node.js 20 or later, and MongoDB 6 or later running locally or remotely.

```bash
# 1. Backend
cd server
cp .env.example .env          # set MONGODB_URI if not using localhost
npm install
npm run seed                  # imports the CSV and pads to 500 learners
npm start                     # API on http://localhost:4000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                   # SPA on http://localhost:5173, proxies /api to :4000
```

Re-running `npm run seed` is safe: records are upserted. Use `npm run seed -- --reset` to clear the collections first.

Tests (no database needed): `cd server && npm test`

Production build of the client: `cd client && npm run build`. The output is in `client/dist`.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/sprints_talent` | Database connection |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `SEED_TARGET` | `500` | Total learners after seeding |

The server reads `server/.env` with a small loader built on Node's `fs` and `path` modules. Real environment variables take precedence over the file.

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Liveness and database state |
| GET | `/api/meta` | Tracks, statuses and skills for filter controls |
| GET | `/api/learners` | Search. Query: `skills` (comma list), `mode` (`all` or `any`), `track`, `status`, `minScore`, `page`, `limit` (max 50) |
| GET | `/api/learners/:learnerId` | Profile with capstone projects |
| PUT | `/api/learners/:learnerId/status` | Body: `{ "availability_status": "Employed" }` |
| POST | `/api/interview-requests` | Body: `learner_id`, `employer_name`, `employer_email`, `company`, optional `message`, `preferred_window` |

Errors use one shape: `{ "error": { "message": "...", "details": ... } }`. Status codes: 400 invalid input, 404 unknown resource, 413 body too large, 415 wrong content type, 422 database validation, 500 internal (details hidden).

## Architecture decisions

- **Three tiers.** React runs on its own port and talks only to `/api`. Express holds the business rules (`src/services`, `src/utils/talentMatching.js`). MongoDB holds the data.
- **Dependency injection for routes.** `createApp({ services })` lets tests run the full HTTP stack against stub services.
- **Matching is split.** MongoDB prefilters by skill, track, status and score. JavaScript then scores each candidate with `reduce` (matched and missing skills, match percent) and ranks with `sort`.
- **Safe ingestion.** The normalizer never throws. Missing scores become `null`, out-of-range values are clamped, unknown availability is treated as "Not Available" so unqualified candidates are never shown as open, and rows without an ID are rejected and reported.
- **Async hooks without loops.** `useAsync` aborts stale requests and runs only when its primitive dependencies change. Filters live in the URL, so they survive reloads and can be shared.
- **Uncontrolled forms.** Search and interview forms read `FormData` on submit rather than tracking every keystroke.

## Data notes

- The 30 rows from `legacy_learners_data.csv` are imported as real records.
- The kickoff deck calls for 500 profiles. The 500-profile JSON was not supplied, so the seed pads the dataset with **synthetic** learners (`is_synthetic: true`) and **synthetic** capstone projects (`repo_url: null`). Synthetic records are labelled in the UI.
- The CSV has no project data, so project records are also synthetic.

## Known limitations

- Matching runs in memory after the Mongo prefilter, which suits a few thousand candidates. Larger pools need a pipeline-based ranking step.
- No authentication. Employer identity is entered per request. Production use needs login and role checks.
- Employer details are stored in the browser only (`localStorage`).
- Interview requests are stored and shown as "requested". Notifications and calendar booking are not built.
- The end-to-end tests of the database layer need a running MongoDB. This was not verified in the build sandbox, which could not download a MongoDB binary.
