/**
 * Deterministic generator for SYNTHETIC graduate profiles and capstone projects.
 *
 * The client's 500-profile JSON was not provided with the brief, so the seed pads the
 * real legacy CSV rows up to the target size. Every generated record is flagged
 * is_synthetic: true, and synthetic projects carry repo_url: null so no fake links exist.
 */

const FIRST_NAMES = [
  'Yusuf', 'Aisha', 'Omar', 'Layla', 'Hamza', 'Noor', 'Khalid', 'Reem', 'Bilal', 'Sara',
  'Faisal', 'Lina', 'Mazen', 'Dalia', 'Tamer', 'Hana', 'Adel', 'Rawan', 'Sami', 'Jana',
];
const LAST_NAMES = [
  'Hassan', 'Mostafa', 'Nasser', 'Khalil', 'Saleh', 'Ibrahim', 'Abdelaziz', 'Fouad',
  'Hamdy', 'Gamal', 'Rashed', 'Tawfik', 'Sultan', 'Qasim', 'Anwar', 'Rizk',
];

const PROJECT_CATALOG = {
  'Full-Stack Web Development': ['Marketplace Storefront', 'Team Task Board', 'Job Listings API'],
  'Frontend Development': ['Accessible Design System', 'Analytics Dashboard SPA', 'Portfolio Site Builder'],
  'Backend Development': ['Payments Microservice', 'Inventory REST API', 'Auth Service with JWT'],
  'Data Science & AI': ['Customer Churn Model', 'Arabic Sentiment Classifier', 'Demand Forecasting Pipeline'],
  'Mobile Development': ['Habit Tracker App', 'Offline-first Notes App', 'Delivery Tracking App'],
  'DevOps Engineering': ['CI/CD Pipeline for Microservices', 'Infrastructure as Code Lab', 'Container Monitoring Stack'],
};

const AVAILABILITY_WEIGHTS = [
  ['Actively Interviewing', 0.3],
  ['Open to Offers', 0.3],
  ['Employed', 0.25],
  ['Not Available', 0.15],
];

/** mulberry32: small seeded PRNG so every seed run produces the same dataset. */
export function createRandom(seed = 42) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (random, list) => list[Math.floor(random() * list.length)];

const pickWeighted = (random, weighted) => {
  const roll = random();
  let cumulative = 0;
  for (const [value, weight] of weighted) {
    cumulative += weight;
    if (roll < cumulative) return value;
  }
  return weighted[weighted.length - 1][0];
};

/** Builds a track -> skills pool from the real rows, so synthetic skills stay realistic. */
export function buildTrackSkillPools(realRows) {
  return realRows.reduce((pools, row) => {
    const track = String(row.primary_track ?? '').trim();
    if (!track) return pools;
    const skills = String(row.top_skills ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    pools[track] = [...new Set([...(pools[track] ?? []), ...skills])];
    return pools;
  }, {});
}

/** Generates `count` synthetic learner rows in the same shape as the legacy CSV. */
export function generateLearnerRows({ count, startIndex = 2001, trackSkillPools, seed = 42 }) {
  const random = createRandom(seed);
  const tracks = Object.keys(trackSkillPools);
  if (tracks.length === 0 || count <= 0) return [];

  return Array.from({ length: count }, (_, i) => {
    const track = pick(random, tracks);
    const pool = trackSkillPools[track];
    const skillCount = Math.min(pool.length, 3 + Math.floor(random() * 3));
    const skills = [...pool].sort(() => random() - 0.5).slice(0, skillCount);

    return {
      learner_id: `LRN-${startIndex + i}`,
      full_name: `${pick(random, FIRST_NAMES)} ${pick(random, LAST_NAMES)}`,
      primary_track: track,
      sprint_completion_rate: String(60 + Math.floor(random() * 41)),
      ai_grader_score: (65 + Math.round(random() * 3450) / 100).toFixed(1),
      top_skills: skills.join(', '),
      availability_status: pickWeighted(random, AVAILABILITY_WEIGHTS),
    };
  });
}

/** Generates 1-2 synthetic capstone projects for each learner row. */
export function generateProjectRows(learnerRows, seed = 7) {
  const random = createRandom(seed);
  return learnerRows.flatMap((learner) => {
    const titles = PROJECT_CATALOG[learner.primary_track] ?? ['Applied Capstone Project'];
    const count = 1 + Math.floor(random() * 2);
    const chosen = [...titles].sort(() => random() - 0.5).slice(0, Math.min(count, titles.length));
    // Accepts raw CSV rows (comma-separated string) and normalized learners (array).
    const skills = Array.isArray(learner.top_skills)
      ? learner.top_skills
      : String(learner.top_skills ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    return chosen.map((title, index) => ({
      project_id: `${learner.learner_id}-P${index + 1}`,
      learner_id: learner.learner_id,
      title,
      track: learner.primary_track,
      summary: `Applied ${learner.primary_track.toLowerCase()} project: ${title}. Synthetic sample for demo purposes.`,
      skills: skills.slice(0, 3),
      repo_url: null,
      is_synthetic: true,
    }));
  });
}
