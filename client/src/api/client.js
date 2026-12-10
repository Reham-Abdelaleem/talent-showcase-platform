/**
 * Thin fetch wrapper. Every call accepts an AbortSignal so React effects can cancel
 * in-flight requests on unmount or when filters change.
 */
const BASE_URL = '/api';

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    signal,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new HttpError(
      response.status,
      data?.error?.message ?? `Request failed with status ${response.status}`,
      data?.error?.details,
    );
  }
  return data;
}

export const api = {
  getMeta: (signal) => request('/meta', { signal }),
  getStats: (signal) => request('/stats', { signal }),
  searchLearners: (queryString, signal) => request(`/learners?${queryString}`, { signal }),
  getLearner: (learnerId, signal) => request(`/learners/${encodeURIComponent(learnerId)}`, { signal }),
  updateStatus: (learnerId, availabilityStatus) =>
    request(`/learners/${encodeURIComponent(learnerId)}/status`, {
      method: 'PUT',
      body: { availability_status: availabilityStatus },
    }),
  createInterviewRequest: (payload) => request('/interview-requests', { method: 'POST', body: payload }),
};
