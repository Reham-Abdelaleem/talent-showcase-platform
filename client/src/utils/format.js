/** Turns a status label into a CSS-safe slug, e.g. "Open to Offers" -> "open-to-offers". */
export function slugify(value) {
  return String(value ?? 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/** Shows a value or an em dash when it is missing, with an optional suffix. */
export const display = (value, suffix = '') =>
  value === null || value === undefined ? '—' : `${value}${suffix}`;
