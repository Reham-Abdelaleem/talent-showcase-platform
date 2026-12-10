import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSkills, scoreLearner, rankCandidates, paginate } from '../src/utils/talentMatching.js';

const learners = [
  { learner_id: 'A', full_name: 'Ahmed', ai_grader_score: 94.5, skills_normalized: ['node.js', 'react', 'mongodb'] },
  { learner_id: 'B', full_name: 'Bassem', ai_grader_score: 99.0, skills_normalized: ['react', 'css'] },
  { learner_id: 'C', full_name: 'Carla', ai_grader_score: 80.0, skills_normalized: ['python'] },
];

test('parseSkills trims, lower-cases, de-duplicates and drops empties', () => {
  assert.deepEqual(parseSkills(' React, node.js ,,REACT '), ['react', 'node.js']);
  assert.deepEqual(parseSkills(['Node.js', '  ']), ['node.js']);
  assert.deepEqual(parseSkills(undefined), []);
});

test('scoreLearner partitions required skills with reduce', () => {
  const scored = scoreLearner(learners[0], ['react', 'node.js', 'python']);
  assert.deepEqual(scored.matchedSkills, ['react', 'node.js']);
  assert.deepEqual(scored.missingSkills, ['python']);
  assert.equal(scored.matchPercent, 67);
});

test('scoreLearner handles a learner with no skills field', () => {
  const scored = scoreLearner({ learner_id: 'X', full_name: 'X' }, ['react']);
  assert.equal(scored.matchPercent, 0);
  assert.deepEqual(scored.missingSkills, ['react']);
});

test('rankCandidates applies all-mode, sorts by match then grader score', () => {
  const ranked = rankCandidates(learners, ['react'], 'all');
  assert.deepEqual(ranked.map((l) => l.learner_id), ['B', 'A']);

  const anyMode = rankCandidates(learners, ['react', 'python'], 'any');
  assert.deepEqual(anyMode.map((l) => l.learner_id), ['B', 'A', 'C']);

  const allMode = rankCandidates(learners, ['react', 'python'], 'all');
  assert.deepEqual(allMode, []);
});

test('rankCandidates with no required skills returns everyone, ordered by grader score', () => {
  const ranked = rankCandidates(learners, [], 'all');
  assert.deepEqual(ranked.map((l) => l.learner_id), ['B', 'A', 'C']);
});

test('paginate slices and reports totals', () => {
  const page = paginate([1, 2, 3, 4, 5], 2, 2);
  assert.deepEqual(page.items, [3, 4]);
  assert.equal(page.total, 5);
  assert.equal(page.totalPages, 3);
});

test('paginate on an empty list still reports one page', () => {
  const page = paginate([], 1, 10);
  assert.deepEqual(page.items, []);
  assert.equal(page.totalPages, 1);
});
