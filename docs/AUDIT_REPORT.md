# Phase 1 Audit: Requirements Coverage

Audit date: 2026-12-10. Scope: the existing `talent-showcase/` project, checked against the implementation brief.
Status key: **Done** (implemented and tested), **Partial**, **Missing**, **Blocked** (needs an external step).

## Backend

| Requirement | Status | Evidence / gap |
|---|---|---|
| GET /api/health | Done | `routes/metaRoutes.js`, tested |
| GET /api/meta | Done | tracks, statuses, skills; tested |
| GET /api/learners (search, filter, paging, skills matching) | Done | `services/learnerService.js`, `utils/talentMatching.js`; tested in pure logic and HTTP stub |
| GET /api/learners/:id | Done | returns projects too; DB path not tested live |
| PUT /api/learners/:id/status | Done | validated against the enum |
| POST /api/interview-requests | Done | validated; learner existence checked |
| Dashboard statistics endpoint (total learners, available, projects, interview requests) | **Missing** | No endpoint. Added in this phase. |
| Project endpoints | Missing (optional) | Brief says "if they exist". Projects are only returned inside the learner detail. |
| Centralized error handling, request logging, JSON guard | Done | `middleware/` |
| Database error handling | Partial | Mongoose errors mapped (CastError, ValidationError); no unit tests for them |
| Indexes | Done | `skills_normalized`, compound index on learners |
| Seed: read CSV, normalize, handle missing, synthetic padding, idempotent upsert | Done | `scripts/seed.js`; dry-run verified, live run blocked by Mongo |
| Seed: document insert/update/reset behaviour | Partial | Mentioned in README, not in a dedicated section |
| Performance measurement (<300 ms) with method and results | **Blocked** | Measured only against an in-memory store. Needs a live MongoDB run. |
| Tests: 33 existing + new coverage | Partial | 33 pass. Missing tests for stats, DB error mapping and the seed's upsert path. |
| `.env.example`, no `.env` committed | Done | `.gitignore` was missing; added in this phase |

## Frontend

| Requirement | Status | Evidence / gap |
|---|---|---|
| Atomic Design folders (atoms, molecules, organisms, templates) | Partial | Folders exist, but many named components from the brief are missing |
| Atoms: Button, Badge, Chip, Alert | Done | |
| Atoms: Input, Select, Label, Avatar, Icon, Spinner, Skeleton, Typography, Card | **Missing** | Inline markup in molecules/organisms instead |
| Molecules: FormField, Pagination, RadioGroup, Stat, StatusBadge, MatchBadge, SkillChips | Done | Names differ slightly from the brief |
| Molecules: SearchInput, FilterSelect, LearnerCardHeader, StatCard, EmptyState, ErrorState | **Missing** | Empty and error text is inline in `LearnerResults` |
| Organisms: SiteHeader, SearchPanel, LearnerCard, LearnerResults, LearnerProfileHeader, ProjectList, InterviewRequestForm, EmployerSettingsForm | Done | |
| Organisms: Sidebar, TopNavigation, DashboardHeader, DashboardStats, LearnerGrid, DashboardLayout | **Missing** | There is a top bar only, no sidebar, and no stats cards |
| Templates: AppTemplate, SidebarTemplate, DetailTemplate | Partial | Brief names DashboardTemplate, LearnerDetailsTemplate, SettingsTemplate |
| Pages | Partial | Brief names LearnerDetailsPage; the project uses LearnerDetailPage |
| Hooks: useLearners, useLearnerDetails | Missing | Generic `useAsync` is used instead, which is cleaner but does not match the brief |
| Services layer (api.js, learnerService.js, interviewService.js) | Missing | `api/client.js` holds all calls in one file |
| Summary stats on the dashboard | **Missing** | Blocked on the stats endpoint, which is added in this phase |
| Sidebar navigation | **Missing** | |
| Client-side routing, not-found page | Done | |
| Loading, empty, error, success states | Done | Inline; to be extracted into shared states |
| Interview form: validation, success/failure feedback, no fake success | Done | Browser-tested before the refactor |
| Status update with loading and error feedback | Done | |
| Settings page (profile, contact) | Done | Interface preferences not included |
| Clear distinction of synthetic records | Done | "sample data" tag on projects; **no tag on synthetic learner cards yet** |
| Portfolio/GitHub links | Not applicable | No URL field in the CSV; synthetic projects have `repo_url: null` and it is not shown |
| Responsive layout | Done | Checked at 390 px with no horizontal overflow |

## Documentation and deliverables

| Deliverable | Status |
|---|---|
| Root README (sections 1–17) | Partial. Covers setup, env, API, testing, limitations. Missing: screenshots, future improvements, a fuller architecture section. |
| docs/Talent_Showcase_Project_Charter.pdf | Missing |
| docs/Talent_Showcase_Technical_Handover_Report.pdf | Missing (a draft exists under another name) |
| docs/CHANGELOG.md | Missing (this phase's entries are added below) |
| presentation/*.pptx and *.pdf | Missing (a draft exists under another name) |
| demo/README.md (recording guide and script) | Missing |
| Screenshots | Blocked on a live run with MongoDB |
| Git and hygiene (.gitignore, no node_modules, no .env) | Partial. The zip is clean. `.gitignore` added in this phase. Not a git repo yet. |

## Blockers

1. **Live MongoDB verification and performance numbers.** These need `npm run seed` and `npm start` running on the user's machine. The sandbox cannot run MongoDB. Required action: run the seed, time `GET /api/learners` with `curl` or the browser, and send the numbers back.
2. **Screenshots.** Need the running app with real data. Required action: the user takes them after step 1.
3. **Recorded demo.** Cannot be produced here. A recording guide and script are planned instead, as the brief allows.
