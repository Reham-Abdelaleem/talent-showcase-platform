import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLearner } from '../src/utils/learnerNormalizer.js';

const goodRow = {
  learner_id: 'LRN-1001',
  full_name: '  Ahmed Youssef ',
  primary_track: 'Full-Stack Web Development',
  sprint_completion_rate: '100',
  ai_grader_score: '94.5',
  top_skills: 'Node.js, React, MongoDB, Express',
  availability_status: 'Actively Interviewing',
};

test('normalizes a clean legacy row and keeps display casing for skills', () => {
  const result = normalizeLearner(goodRow);
  assert.equal(result.ok, true);
  assert.equal(result.value.full_name, 'Ahmed Youssef');
  assert.deepEqual(result.value.top_skills, ['Node.js', 'React', 'MongoDB', 'Express']);
  assert.deepEqual(result.value.skills_normalized, ['node.js', 'react', 'mongodb', 'express']);
  assert.equal(result.value.ai_grader_score, 94.5);
  assert.equal(result.value.is_synthetic, false);
});

test('rejects rows without an identity instead of throwing', () => {
  assert.equal(normalizeLearner({ full_name: 'No Id' }).ok, false);
  assert.equal(normalizeLearner({ learner_id: 'LRN-9' }).ok, false);
  assert.equal(normalizeLearner(null).ok, false);
});

test('missing or non-numeric scores become null and out-of-range values are clamped', () => {
  const blank = normalizeLearner({ ...goodRow, ai_grader_score: '', sprint_completion_rate: 'n/a' });
  assert.equal(blank.value.ai_grader_score, null);
  assert.equal(blank.value.sprint_completion_rate, null);

  const clamped = normalizeLearner({ ...goodRow, ai_grader_score: '140', sprint_completion_rate: '-5' });
  assert.equal(clamped.value.ai_grader_score, 100);
  assert.equal(clamped.value.sprint_completion_rate, 0);
});

test('unknown or missing availability is treated conservatively as Not Available', () => {
  const unknown = normalizeLearner({ ...goodRow, availability_status: 'Maybe later' });
  assert.equal(unknown.value.availability_status, 'Not Available');
  assert.equal(unknown.warnings.length, 1);

  const missing = normalizeLearner({ ...goodRow, availability_status: undefined });
  assert.equal(missing.value.availability_status, 'Not Available');
});

test('missing skills and track are defaulted and reported as warnings', () => {
  const result = normalizeLearner({ learner_id: 'LRN-2', full_name: 'Sara', top_skills: '' });
  assert.equal(result.value.primary_track, 'Unassigned');
  assert.deepEqual(result.value.top_skills, []);
  assert.ok(result.warnings.some((w) => w.includes('no skills')));
});
