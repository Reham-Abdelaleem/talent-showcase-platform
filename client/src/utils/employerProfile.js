/**
 * Employer details kept in this browser only, so repeat interview requests are quick to send.
 * localStorage can be unavailable (private mode, blocked storage), so every access is guarded.
 */
const STORAGE_KEY = 'sprints.employerProfile';

export const EMPTY_PROFILE = Object.freeze({ employer_name: '', employer_email: '', company: '' });

export function readEmployerProfile() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY_PROFILE, ...JSON.parse(raw) } : { ...EMPTY_PROFILE };
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

export function saveEmployerProfile(profile) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

/** Removes the saved employer details from this browser. Returns false if storage is unavailable. */
export function clearEmployerProfile() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}