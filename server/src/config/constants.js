export const AVAILABILITY_STATUSES = Object.freeze([
  'Actively Interviewing',
  'Open to Offers',
  'Employed',
  'Not Available',
]);

export const INTERVIEW_STATUSES = Object.freeze(['requested', 'accepted', 'declined']);

export const MATCH_MODES = Object.freeze(['all', 'any']);

export const PAGINATION = Object.freeze({
  defaultPage: 1,
  defaultLimit: 12,
  maxLimit: 50,
});

export const LIMITS = Object.freeze({
  messageMaxLength: 1000,
  nameMaxLength: 100,
  skillsMaxCount: 20,
  jsonBodyLimit: '100kb',
});
