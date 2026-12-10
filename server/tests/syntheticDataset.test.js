import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTrackSkillPools,
  generateLearnerRows,
  generateProjectRows,
  createRandom,
} from '../scripts/lib/syntheticDataset.js';
import { normalizeLearner } from '../src/utils/learnerNormalizer.js';

const realRows = [
  { learner_id: 'LRN-1', full_name: 'A', primary_track: 'Backend Development', top_skills: 'Node.js, Express, Redis', ai_grader_score: '90', availability_status: 'Open to Offers' },
  { learner_id: 'LRN-2', full_name: 'B', primary_track: 'Frontend Development', top_skills: 'React, CSS, HTML', ai_grader_score: '85', availability_status: 'Employed' },
];

test('the seeded random generator is deterministic', () => {
  const a = createRandom(42);
  const b = createRandom(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test('track skill pools come from the real rows', () => {
  const pools = buildTrackSkillPools(realRows);
  assert.deepEqual(pools['Backend Development'], ['Node.js', 'Express', 'Redis']);
  assert.deepEqual(pools['Frontend Development'], ['React', 'CSS', 'HTML']);
});

test('generated learners are valid, flagged synthetic, and use the requested ids', () => {
  const rows = generateLearnerRows({ count: 50, startIndex: 2001, trackSkillPools: buildTrackSkillPools(realRows) });
  assert.equal(rows.length, 50);
  assert.equal(rows[0].learner_id, 'LRN-2001');
  const normalized = rows.map((row) => normalizeLearner(row, { isSynthetic: true }));
  assert.ok(normalized.every((r) => r.ok && r.value.is_synthetic));
  assert.ok(normalized.every((r) => r.value.top_skills.length >= 3));
});

test('generated projects link to real learners and have no fake repo links', () => {
  const learners = [{ learner_id: 'LRN-9', primary_track: 'Backend Development', top_skills: 'Node.js, Express' }];
  const projects = generateProjectRows(learners);
  assert.ok(projects.length >= 1 && projects.length <= 2);
  assert.ok(projects.every((p) => p.learner_id === 'LRN-9' && p.repo_url === null && p.is_synthetic));
});
