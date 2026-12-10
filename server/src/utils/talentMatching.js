/**
 * Pure business logic for matching graduates to employer skill requirements.
 * No database or Express dependencies, so it is trivially unit-testable.
 *
 * Uses ES6 array methods (map, filter, reduce) as required by the Sprint 2 brief.
 */

export const normalizeSkill = (value) => String(value ?? '').trim().toLowerCase();

/**
 * Accepts "React, Node.js" or ["React", "Node.js"] and returns a de-duplicated,
 * lower-cased list of skills with empty entries removed.
 */
export const parseSkills = (input) => {
  const raw = Array.isArray(input) ? input : String(input ?? '').split(',');
  return [...new Set(raw.map(normalizeSkill).filter(Boolean))];
};

/**
 * Compares a learner's skills to the required skills.
 * reduce() partitions the required list into matched and missing skills.
 */
export const scoreLearner = (learner, requiredSkills) => {
  const learnerSkills = new Set(learner.skills_normalized ?? []);
  const { matched, missing } = requiredSkills.reduce(
    (acc, skill) => {
      (learnerSkills.has(skill) ? acc.matched : acc.missing).push(skill);
      return acc;
    },
    { matched: [], missing: [] },
  );

  const matchPercent = requiredSkills.length
    ? Math.round((matched.length / requiredSkills.length) * 100)
    : null;

  return { matchedSkills: matched, missingSkills: missing, matchPercent };
};

/**
 * mode "all": learner must have every required skill.
 * mode "any": learner must have at least one required skill.
 * With no required skills, every learner passes.
 */
export const passesSkillMode = (scored, requiredSkills, mode = 'all') => {
  if (requiredSkills.length === 0) return true;
  return mode === 'any'
    ? scored.matchedSkills.length > 0
    : scored.missingSkills.length === 0;
};

/** Best match first, then grader score, then name for a stable order. */
export const compareCandidates = (a, b) => {
  const matchDiff = (b.matchPercent ?? 0) - (a.matchPercent ?? 0);
  if (matchDiff !== 0) return matchDiff;
  const graderDiff = (b.ai_grader_score ?? -1) - (a.ai_grader_score ?? -1);
  if (graderDiff !== 0) return graderDiff;
  return String(a.full_name).localeCompare(String(b.full_name));
};

/**
 * Scores, filters and sorts a list of learners in memory.
 * Returns the ranked candidates with match metadata attached.
 */
export const rankCandidates = (learners, requiredSkills, mode = 'all') =>
  learners
    .map((learner) => ({ learner, scored: scoreLearner(learner, requiredSkills) }))
    .filter(({ scored }) => passesSkillMode(scored, requiredSkills, mode))
    .map(({ learner, scored }) => ({ ...learner, ...scored }))
    .sort(compareCandidates);

export const paginate = (items, page, limit) => {
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    total: items.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(items.length / limit)),
  };
};
