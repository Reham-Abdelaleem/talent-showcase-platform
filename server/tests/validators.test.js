import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSearchQuery, validateInterviewRequest, validateStatusUpdate } from '../src/utils/validators.js';
import { ApiError } from '../src/utils/ApiError.js';

test('parseSearchQuery applies defaults', () => {
  const criteria = parseSearchQuery({});
  assert.deepEqual(criteria, {
    skills: [], mode: 'all', status: null, track: null, minScore: null, page: 1, limit: 12,
  });
});

test('parseSearchQuery parses skills and numeric fields', () => {
  const criteria = parseSearchQuery({ skills: 'React,Node.js', mode: 'any', minScore: '90', page: '2', limit: '5' });
  assert.deepEqual(criteria.skills, ['react', 'node.js']);
  assert.equal(criteria.mode, 'any');
  assert.equal(criteria.minScore, 90);
  assert.equal(criteria.page, 2);
  assert.equal(criteria.limit, 5);
});

test('parseSearchQuery rejects bad input with 400', () => {
  assert.throws(() => parseSearchQuery({ mode: 'some' }), (e) => e instanceof ApiError && e.status === 400);
  assert.throws(() => parseSearchQuery({ limit: '500' }), (e) => e.status === 400);
  assert.throws(() => parseSearchQuery({ minScore: 'high' }), (e) => e.status === 400);
  assert.throws(() => parseSearchQuery({ status: 'Retired' }), (e) => e.status === 400);
});

test('validateStatusUpdate accepts only known statuses', () => {
  assert.deepEqual(validateStatusUpdate({ availability_status: 'Employed' }), { availability_status: 'Employed' });
  assert.throws(() => validateStatusUpdate({ availability_status: 'Hired' }), (e) => e.status === 400);
  assert.throws(() => validateStatusUpdate(undefined), (e) => e.status === 400);
});

const validInterview = {
  learner_id: 'LRN-1001',
  employer_name: 'Dina Hany',
  employer_email: 'Dina@Example.com',
  company: 'Acme Cairo',
  message: 'We would like to discuss a frontend role.',
  preferred_window: 'Sun-Tue mornings',
};

test('validateInterviewRequest returns a clean payload with lower-cased email', () => {
  const payload = validateInterviewRequest(validInterview);
  assert.equal(payload.employer_email, 'dina@example.com');
  assert.equal(payload.status, 'requested');
});

test('validateInterviewRequest reports every invalid field together', () => {
  try {
    validateInterviewRequest({ employer_email: 'not-an-email', message: 'x'.repeat(1001) });
    assert.fail('expected a 400');
  } catch (err) {
    assert.equal(err.status, 400);
    const fields = err.details.map((d) => d.field).sort();
    assert.deepEqual(fields, ['company', 'employer_email', 'employer_name', 'learner_id', 'message']);
  }
});
