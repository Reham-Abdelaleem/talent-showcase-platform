import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { ApiError } from '../src/utils/ApiError.js';

/**
 * HTTP-level tests with stubbed services, so no database is needed.
 * They prove routing, query parsing, JSON guards and the error contract.
 */
const sampleLearners = [
  { learner_id: 'LRN-1001', full_name: 'Ahmed Youssef', primary_track: 'Full-Stack Web Development', ai_grader_score: 94.5, top_skills: ['Node.js', 'React'], skills_normalized: ['node.js', 'react'], availability_status: 'Actively Interviewing', is_synthetic: false },
  { learner_id: 'LRN-1002', full_name: 'Nourhan Tariq', primary_track: 'Data Science & AI', ai_grader_score: 91.2, top_skills: ['Python'], skills_normalized: ['python'], availability_status: 'Open to Offers', is_synthetic: false },
];

const learnerStub = {
  async searchLearners(criteria) {
    const { rankCandidates, paginate } = await import('../src/utils/talentMatching.js');
    const ranked = rankCandidates(sampleLearners, criteria.skills, criteria.mode);
    const page = paginate(ranked, criteria.page, criteria.limit);
    return { ...page, items: page.items.map(({ skills_normalized, ...rest }) => rest) };
  },
  async getLearnerById(id) {
    const found = sampleLearners.find((l) => l.learner_id === id);
    if (!found) throw ApiError.notFound(`Learner ${id} not found`);
    return { ...found, projects: [] };
  },
  async updateAvailability(id, body) {
    if (!sampleLearners.some((l) => l.learner_id === id)) throw ApiError.notFound('missing');
    if (body?.availability_status !== 'Employed') throw ApiError.badRequest('Invalid availability_status');
    return { learner_id: id, availability_status: body.availability_status };
  },
  async getMeta() {
    return { tracks: ['Data Science & AI'], statuses: [], skills: ['node.js', 'python', 'react'] };
  },
};

const interviewStub = {
  async createRequest(body) {
    if (body?.learner_id !== 'LRN-1001') throw ApiError.notFound('Learner not found');
    return { id: 'abc', learner_id: 'LRN-1001', status: 'requested', created_at: new Date(0) };
  },
};

const statsStub = {
  async getSummary() {
    return { totalLearners: 500, availableLearners: 264, totalProjects: 739, interviewRequests: 3 };
  },
};

let server;
let base;

before(async () => {
  const app = createApp({ services: { learners: learnerStub, interviews: interviewStub, stats: statsStub } });
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

const json = async (method, path, body, headers = {}) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};

test('GET /api/health reports ok', async () => {
  const { status, body } = await json('GET', '/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
});

test('GET /api/learners filters by skill and returns pagination metadata', async () => {
  const { status, body } = await json('GET', '/learners?skills=React&mode=all');
  assert.equal(status, 200);
  assert.equal(body.total, 1);
  assert.equal(body.items[0].learner_id, 'LRN-1001');
  assert.equal(body.items[0].skills_normalized, undefined, 'internal match keys must not leak');
});

test('GET /api/learners returns 400 for invalid query parameters', async () => {
  const { status, body } = await json('GET', '/learners?mode=maybe');
  assert.equal(status, 400);
  assert.equal(body.error.details.field, 'mode');
});

test('GET /api/learners/:id returns 404 for an unknown learner', async () => {
  const { status, body } = await json('GET', '/learners/LRN-404');
  assert.equal(status, 404);
  assert.match(body.error.message, /not found/);
});

test('PUT status rejects non-JSON content types with 415', async () => {
  const res = await fetch(`${base}/learners/LRN-1001/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'text/plain' },
    body: 'Employed',
  });
  assert.equal(res.status, 415);
});

test('PUT status rejects a JSON array body with 400', async () => {
  const { status } = await json('PUT', '/learners/LRN-1001/status', []);
  assert.equal(status, 400);
});

test('PUT status updates a valid status', async () => {
  const { status, body } = await json('PUT', '/learners/LRN-1001/status', { availability_status: 'Employed' });
  assert.equal(status, 200);
  assert.equal(body.availability_status, 'Employed');
});

test('malformed JSON returns 400 with a clear message, not a stack trace', async () => {
  const { status, body } = await json('POST', '/interview-requests', '{"learner_id": ');
  assert.equal(status, 400);
  assert.equal(body.error.message, 'Malformed JSON body');
});

test('POST /api/interview-requests returns 201 for a valid request', async () => {
  const { status, body } = await json('POST', '/interview-requests', { learner_id: 'LRN-1001' });
  assert.equal(status, 201);
  assert.equal(body.status, 'requested');
});

test('unknown routes return a JSON 404', async () => {
  const { status, body } = await json('GET', '/nope');
  assert.equal(status, 404);
  assert.ok(body.error.message.includes('No route'));
});

test('GET /api/meta returns filter options', async () => {
  const { status, body } = await json('GET', '/meta');
  assert.equal(status, 200);
  assert.ok(Array.isArray(body.skills));
});

test('GET /api/stats returns the dashboard summary counts', async () => {
  const { status, body } = await json('GET', '/stats');
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body).sort(), ['availableLearners', 'interviewRequests', 'totalLearners', 'totalProjects']);
});
