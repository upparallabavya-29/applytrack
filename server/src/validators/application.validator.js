import {
  APPLICATION_STATUSES,
  FIELD_LIMITS,
  JOB_TYPES,
  PAGINATION,
  SORT_OPTIONS,
} from '../constants/application.js';
import {
  checkEnum,
  checkString,
  isBlank,
  isHttpUrl,
  isPlainObject,
  parseOptionalDate,
  parseOptionalNumber,
} from './rules.js';

const TEXT_FIELDS = [
  { key: 'company', label: 'Company', requiredOnCreate: true, max: FIELD_LIMITS.company },
  { key: 'role', label: 'Role', requiredOnCreate: true, max: FIELD_LIMITS.role },
  { key: 'location', label: 'Location', max: FIELD_LIMITS.location },
  { key: 'notes', label: 'Notes', max: FIELD_LIMITS.notes },
];
const ENUM_FIELDS = [
  { key: 'status', label: 'Status', allowed: APPLICATION_STATUSES },
  { key: 'jobType', label: 'Job type', allowed: JOB_TYPES },
];
const NUMBER_FIELDS = [
  { key: 'salaryMin', label: 'Minimum salary' },
  { key: 'salaryMax', label: 'Maximum salary' },
];
const DATE_FIELDS = [
  { key: 'appliedDate', label: 'Applied date' },
  { key: 'followUpDate', label: 'Follow-up date' },
];

export const EDITABLE_FIELDS = [
  ...TEXT_FIELDS.map((field) => field.key),
  ...ENUM_FIELDS.map((field) => field.key),
  ...NUMBER_FIELDS.map((field) => field.key),
  ...DATE_FIELDS.map((field) => field.key),
  'jobUrl',
];

export function validateApplication(body, { partial = false } = {}) {
  if (!isPlainObject(body)) return { value: null, errors: { body: 'Request body must be a JSON object.' } };

  const errors = {};
  const value = {};
  const provided = (key) => Object.hasOwn(body, key);

  for (const { key, label, requiredOnCreate, max } of TEXT_FIELDS) {
    if (partial && !provided(key)) continue;
    const required = Boolean(requiredOnCreate);
    const error = checkString(body[key], { label, required, max });
    if (error) errors[key] = error;
    else value[key] = isBlank(body[key]) ? '' : body[key].trim();
  }

  for (const { key, label, allowed } of ENUM_FIELDS) {
    if (!provided(key) || isBlank(body[key])) continue;
    const error = checkEnum(body[key], allowed, label);
    if (error) errors[key] = error;
    else value[key] = body[key];
  }

  for (const { key, label } of NUMBER_FIELDS) {
    if (!provided(key)) continue;
    const parsed = parseOptionalNumber(body[key]);
    if (!parsed.valid) errors[key] = `${label} must be a number.`;
    else if (parsed.value !== null && (parsed.value < 0 || parsed.value > FIELD_LIMITS.salary)) {
      errors[key] = `${label} must be between 0 and ${FIELD_LIMITS.salary.toLocaleString('en-US')}.`;
    } else value[key] = parsed.value;
  }
  if (
    value.salaryMin != null &&
    value.salaryMax != null &&
    !errors.salaryMax &&
    value.salaryMax < value.salaryMin
  ) {
    errors.salaryMax = 'Maximum salary cannot be lower than minimum salary.';
  }

  for (const { key, label } of DATE_FIELDS) {
    if (!provided(key)) continue;
    const parsed = parseOptionalDate(body[key]);
    if (!parsed.valid) errors[key] = `${label} must be a valid date.`;
    else value[key] = parsed.value;
  }

  if (provided('jobUrl')) {
    if (isBlank(body.jobUrl)) value.jobUrl = '';
    else if (typeof body.jobUrl !== 'string' || !isHttpUrl(body.jobUrl.trim())) {
      errors.jobUrl = 'Job link must be a valid http(s) URL.';
    } else if (body.jobUrl.trim().length > FIELD_LIMITS.jobUrl) {
      errors.jobUrl = `Job link must be at most ${FIELD_LIMITS.jobUrl} characters.`;
    } else value.jobUrl = body.jobUrl.trim();
  }

  if (partial && Object.keys(errors).length === 0 && Object.keys(value).length === 0) {
    errors.body = `Provide at least one field to update: ${EDITABLE_FIELDS.join(', ')}.`;
  }

  return Object.keys(errors).length > 0 ? { value: null, errors } : { value, errors };
}

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseStatsQuery(query = {}, now = new Date()) {
  const serverToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (isBlank(query.today)) return { value: { today: new Date(serverToday) }, errors: {} };

  const raw = query.today;
  const today = typeof raw === 'string' && DATE_ONLY_PATTERN.test(raw) ? new Date(`${raw}T00:00:00.000Z`) : null;
  const isRealDate = today !== null && !Number.isNaN(today.getTime()) && today.toISOString().startsWith(raw);
  if (!isRealDate || Math.abs(today.getTime() - serverToday) > DAY_MS) {
    return { value: null, errors: { today: 'Today must be the current date as YYYY-MM-DD.' } };
  }
  return { value: { today }, errors: {} };
}

export function parseListQuery(query = {}) {
  const errors = {};
  const toInt = (raw, fallback) => {
    if (isBlank(raw)) return fallback;
    return typeof raw === 'string' && /^\d+$/.test(raw.trim()) ? Number(raw) : Number.NaN;
  };

  const page = toInt(query.page, 1);
  if (!Number.isInteger(page) || page < 1 || page > PAGINATION.maxPage) {
    errors.page = `Page must be a whole number from 1 to ${PAGINATION.maxPage}.`;
  }

  const limit = toInt(query.limit, PAGINATION.defaultLimit);
  if (!Number.isInteger(limit) || limit < 1 || limit > PAGINATION.maxLimit) {
    errors.limit = `Limit must be a whole number from 1 to ${PAGINATION.maxLimit}.`;
  }

  const status = isBlank(query.status) || query.status === 'all' ? null : query.status;
  if (status !== null && !APPLICATION_STATUSES.includes(status)) {
    errors.status = `Status must be one of: all, ${APPLICATION_STATUSES.join(', ')}.`;
  }

  const search = typeof query.search === 'string' ? query.search.trim() : '';
  if (query.search !== undefined && typeof query.search !== 'string') {
    errors.search = 'Search must be a single text value.';
  } else if (search.length > 100) errors.search = 'Search text must be at most 100 characters.';

  const sort = isBlank(query.sort) ? '-createdAt' : query.sort;
  if (!SORT_OPTIONS.includes(sort)) errors.sort = `Sort must be one of: ${SORT_OPTIONS.join(', ')}.`;

  return Object.keys(errors).length > 0
    ? { value: null, errors }
    : { value: { page, limit, status, search, sort }, errors };
}
