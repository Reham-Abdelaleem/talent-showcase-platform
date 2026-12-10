import { AVAILABILITY_STATUSES } from '../config/constants.js';
import { normalizeSkill } from './talentMatching.js';

/**
 * Converts one raw legacy CSV row (or any loosely-typed object) into the
 * clean Learner document shape. Never throws: missing or malformed fields
 * become null/defaults, and rows without an identity are rejected with a reason.
 */

const cleanText = (value) => {
  if (value === undefined || value === null) return '';
  return String(value).trim();
};

const toPercent = (value) => {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.min(100, Math.max(0, Math.round(number * 10) / 10));
};

const toAvailability = (value) => {
  const text = cleanText(value);
  // Unknown statuses are treated conservatively as unavailable so employers
  // never see someone who may not be open to offers.
  return AVAILABILITY_STATUSES.includes(text) ? text : 'Not Available';
};

export function normalizeLearner(row, { isSynthetic = false } = {}) {
  const learnerId = cleanText(row?.learner_id);
  const fullName = cleanText(row?.full_name);

  if (!learnerId) return { ok: false, reason: 'missing learner_id' };
  if (!fullName) return { ok: false, reason: `missing full_name for ${learnerId}` };

  // Display skills keep their original casing; the normalized list is the match key.
  const rawSkills = Array.isArray(row.top_skills) ? row.top_skills : String(row.top_skills ?? '').split(',');
  const displaySkills = [...new Set(rawSkills.map(cleanText).filter(Boolean))];
  const normalizedSkills = [...new Set(displaySkills.map(normalizeSkill))];
  const warnings = [];

  if (row.availability_status && !AVAILABILITY_STATUSES.includes(cleanText(row.availability_status))) {
    warnings.push(`unknown availability_status "${cleanText(row.availability_status)}" set to Not Available`);
  }
  if (displaySkills.length === 0) warnings.push('no skills recorded');

  return {
    ok: true,
    value: {
      learner_id: learnerId,
      full_name: fullName,
      primary_track: cleanText(row.primary_track) || 'Unassigned',
      sprint_completion_rate: toPercent(row.sprint_completion_rate),
      ai_grader_score: toPercent(row.ai_grader_score),
      top_skills: displaySkills,
      skills_normalized: normalizedSkills,
      availability_status: toAvailability(row.availability_status),
      is_synthetic: isSynthetic,
    },
    warnings,
  };
}
