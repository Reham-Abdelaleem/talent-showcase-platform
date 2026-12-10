import { AVAILABILITY_STATUSES, INTERVIEW_STATUSES, LIMITS, MATCH_MODES, PAGINATION } from '../config/constants.js';
import { ApiError } from './ApiError.js';
import { parseSkills } from './talentMatching.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toInteger = (value, fallback, field, { min, max }) => {
  if (value === undefined || value === '') return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw ApiError.badRequest(`Invalid ${field}`, { field, expected: `integer between ${min} and ${max}` });
  }
  return number;
};

/** Validates GET /api/learners query parameters into a clean search criteria object. */
export function parseSearchQuery(query = {}) {
  const skills = parseSkills(query.skills);
  if (skills.length > LIMITS.skillsMaxCount) {
    throw ApiError.badRequest('Too many skills in search', { field: 'skills', max: LIMITS.skillsMaxCount });
  }

  const mode = query.mode ?? 'all';
  if (!MATCH_MODES.includes(mode)) {
    throw ApiError.badRequest('Invalid mode', { field: 'mode', allowed: MATCH_MODES });
  }

  const status = query.status ? String(query.status) : null;
  if (status && !AVAILABILITY_STATUSES.includes(status)) {
    throw ApiError.badRequest('Invalid status', { field: 'status', allowed: AVAILABILITY_STATUSES });
  }

  return {
    skills,
    mode,
    status,
    track: query.track ? String(query.track).trim() : null,
    minScore: toInteger(query.minScore, null, 'minScore', { min: 0, max: 100 }),
    page: toInteger(query.page, PAGINATION.defaultPage, 'page', { min: 1, max: 10_000 }),
    limit: toInteger(query.limit, PAGINATION.defaultLimit, 'limit', { min: 1, max: PAGINATION.maxLimit }),
  };
}

export function validateStatusUpdate(body) {
  const status = body?.availability_status;
  if (!AVAILABILITY_STATUSES.includes(status)) {
    throw ApiError.badRequest('Invalid availability_status', {
      field: 'availability_status',
      allowed: AVAILABILITY_STATUSES,
    });
  }
  return { availability_status: status };
}

/** Validates the body of POST /api/interview-requests. Returns a clean object. */
export function validateInterviewRequest(body) {
  const errors = [];
  const text = (value) => (typeof value === 'string' ? value.trim() : '');

  const learnerId = text(body?.learner_id);
  const employerName = text(body?.employer_name);
  const employerEmail = text(body?.employer_email);
  const company = text(body?.company);
  const message = text(body?.message);
  const preferredWindow = text(body?.preferred_window);

  if (!learnerId) errors.push({ field: 'learner_id', message: 'required' });
  if (!employerName || employerName.length > LIMITS.nameMaxLength) {
    errors.push({ field: 'employer_name', message: `required, max ${LIMITS.nameMaxLength} characters` });
  }
  if (!EMAIL_PATTERN.test(employerEmail)) errors.push({ field: 'employer_email', message: 'must be a valid email' });
  if (!company || company.length > LIMITS.nameMaxLength) {
    errors.push({ field: 'company', message: `required, max ${LIMITS.nameMaxLength} characters` });
  }
  if (message.length > LIMITS.messageMaxLength) {
    errors.push({ field: 'message', message: `max ${LIMITS.messageMaxLength} characters` });
  }

  if (errors.length) throw ApiError.badRequest('Invalid interview request', errors);

  return {
    learner_id: learnerId,
    employer_name: employerName,
    employer_email: employerEmail.toLowerCase(),
    company,
    message,
    preferred_window: preferredWindow.slice(0, 200),
    status: INTERVIEW_STATUSES[0],
  };
}
