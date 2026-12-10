/** Converts URL search params into the criteria the search form and API understand. */
export function criteriaFromParams(params) {
  return {
    skills: params.get('skills') ?? '',
    mode: params.get('mode') === 'any' ? 'any' : 'all',
    track: params.get('track') ?? '',
    status: params.get('status') ?? '',
    minScore: params.get('minScore') ?? '',
    page: Number(params.get('page')) > 1 ? Number(params.get('page')) : 1,
  };
}

/** Serializes criteria, dropping empty values so URLs and cache keys stay stable. */
export function toQueryString(criteria) {
  const params = new URLSearchParams();
  Object.entries(criteria).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) params.set(key, String(value));
  });
  return params.toString();
}
