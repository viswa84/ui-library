/**
 * Safely parse the Additional_Info string from the backend.
 * Backend sends JS object literals (not valid JSON) like:
 *   { type: "InputDropForQuery", masterName: "Account_Group", min: 5 }
 *
 * Uses Function constructor (no scope access) instead of eval.
 */
export function parseAdditionalInfo(raw) {
  if (!raw || typeof raw !== 'string') return {};
  const trimmed = raw.trim();
  if (!trimmed) return {};
  try {
    return new Function(`"use strict"; return (${trimmed})`)();
  } catch {
    return {};
  }
}
