# Changelog

## Unreleased (audit and first implementation pass)

### Added
- `GET /api/stats`: dashboard summary counts (total learners, available learners, projects, interview requests). Counts use `countDocuments`.
- Dashboard summary cards (`DashboardStats` organism and `StatCard` molecule) fed by `/api/stats`.
- Root `.gitignore` covering `node_modules`, `.env` files (except `.env.example`), and `client/dist`.
- `docs/AUDIT_REPORT.md`: requirements coverage and blockers from the Phase 1 audit.

### Tests
- Backend: 34 tests (33 existing, 1 new for `/api/stats`), all passing.

### Known gaps
- Live MongoDB verification and performance numbers still need a run on a machine with MongoDB.
- Several atoms and molecules named in the brief are not yet built (see the audit report).
