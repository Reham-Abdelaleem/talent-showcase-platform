/**
 * Seeds MongoDB from data/legacy_learners_data.csv.
 *
 *   npm run seed            upsert real rows, pad with synthetic rows up to SEED_TARGET
 *   npm run seed -- --reset clear the learners and projects collections first
 *
 * Re-running is safe: records are upserted by learner_id and project_id.
 * Bad rows are reported and skipped instead of aborting the whole import.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import { config } from '../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Learner } from '../src/models/Learner.js';
import { Project } from '../src/models/Project.js';
import { normalizeLearner } from '../src/utils/learnerNormalizer.js';
import {
  buildTrackSkillPools,
  generateLearnerRows,
  generateProjectRows,
} from './lib/syntheticDataset.js';

const CSV_PATH = path.join(config.dataDir, 'legacy_learners_data.csv');
const shouldReset = process.argv.includes('--reset');

function readLegacyRows(csvPath) {
  if (!fs.existsSync(csvPath)) throw new Error(`CSV not found at ${csvPath}`);
  const raw = fs.readFileSync(csvPath, 'utf8');
  return parse(raw, { columns: true, skip_empty_lines: true, trim: true, relax_column_count: true });
}

async function main() {
  const started = Date.now();
  const legacyRows = readLegacyRows(CSV_PATH);

  const realLearners = [];
  const rejected = [];
  const warnings = [];
  legacyRows.forEach((row, index) => {
    const result = normalizeLearner(row, { isSynthetic: false });
    if (result.ok) {
      realLearners.push(result.value);
      result.warnings.forEach((w) => warnings.push(`${result.value.learner_id}: ${w}`));
    } else {
      rejected.push({ line: index + 2, reason: result.reason });
    }
  });

  const syntheticNeeded = Math.max(0, config.seedTarget - realLearners.length);
  const syntheticRaw = generateLearnerRows({
    count: syntheticNeeded,
    trackSkillPools: buildTrackSkillPools(legacyRows),
  });
  const syntheticLearners = syntheticRaw
    .map((row) => normalizeLearner(row, { isSynthetic: true }))
    .filter((result) => result.ok)
    .map((result) => result.value);

  const allLearners = [...realLearners, ...syntheticLearners];
  const projects = generateProjectRows(allLearners);

  await connectDatabase(config.mongoUri);

  if (shouldReset) {
    await Promise.all([Learner.deleteMany({}), Project.deleteMany({})]);
    console.log('[seed] cleared learners and projects');
  }

  await Promise.all([Learner.init(), Project.init()]); // ensure indexes exist before bulk writes

  const learnerResult = await Learner.bulkWrite(
    allLearners.map((doc) => ({
      updateOne: { filter: { learner_id: doc.learner_id }, update: { $set: doc }, upsert: true },
    })),
    { ordered: false },
  );

  const projectResult = await Project.bulkWrite(
    projects.map((doc) => ({
      updateOne: { filter: { project_id: doc.project_id }, update: { $set: doc }, upsert: true },
    })),
    { ordered: false },
  );

  const elapsed = ((Date.now() - started) / 1000).toFixed(2);
  console.log(`[seed] CSV rows read:        ${legacyRows.length}`);
  console.log(`[seed] real learners:        ${realLearners.length}`);
  console.log(`[seed] synthetic learners:   ${syntheticLearners.length}`);
  console.log(`[seed] projects (synthetic): ${projects.length}`);
  console.log(`[seed] learners upserted:    ${learnerResult.upsertedCount + learnerResult.modifiedCount} (matched ${learnerResult.matchedCount})`);
  console.log(`[seed] projects upserted:    ${projectResult.upsertedCount + projectResult.modifiedCount}`);
  console.log(`[seed] rejected rows:        ${rejected.length}`);
  rejected.forEach((r) => console.log(`[seed]   line ${r.line}: ${r.reason}`));
  if (warnings.length) {
    console.log(`[seed] warnings (${warnings.length}):`);
    warnings.forEach((w) => console.log(`[seed]   ${w}`));
  }
  console.log(`[seed] done in ${elapsed}s`);

  await disconnectDatabase();
}

main().catch(async (err) => {
  console.error('[seed] failed:', err.message);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
