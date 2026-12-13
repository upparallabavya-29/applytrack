export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export const isBlank = (value) =>
  value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

export function checkString(value, { label, required = false, min = 0, max = Infinity }) {
  if (isBlank(value)) return required ? `${label} is required.` : null;
  if (typeof value !== 'string') return `${label} must be text.`;
  const length = value.trim().length;
  if (length < min) return `${label} must be at least ${min} characters.`;
  if (length > max) return `${label} must be at most ${max} characters.`;
  return null;
}

export function checkEnum(value, allowed, label) {
  if (isBlank(value)) return null;
  return allowed.includes(value) ? null : `${label} must be one of: ${allowed.join(', ')}.`;
}

export function parseOptionalNumber(value) {
  if (isBlank(value)) return { value: null, valid: true };
  if (typeof value !== 'number' && typeof value !== 'string') return { value: null, valid: false };
  const parsed = Number(value);
  return { value: parsed, valid: Number.isFinite(parsed) };
}

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DATE_TIME_PATTERN = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

export function isRealCalendarDate(text) {
  const date = new Date(`${text}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

export function parseOptionalDate(value) {
  if (isBlank(value)) return { value: null, valid: true };
  if (typeof value !== 'string') return { value: null, valid: false };
  const text = value.trim();
  const datePart = DATE_ONLY_PATTERN.test(text) ? text : DATE_TIME_PATTERN.exec(text)?.[1];
  if (!datePart || !isRealCalendarDate(datePart)) return { value: null, valid: false };
  const date = new Date(text);
  const year = date.getUTCFullYear();
  return { value: date, valid: !Number.isNaN(date.getTime()) && year >= 1970 && year <= 2100 };
}

export function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
