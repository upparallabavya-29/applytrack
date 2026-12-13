const DAY_MS = 24 * 60 * 60 * 1000;

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const numberFormatter = new Intl.NumberFormat('en-US');
const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const shortDateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export function formatCount(value) {
  return numberFormatter.format(value);
}

export function formatShortDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : shortDateFormatter.format(date);
}

export function formatWeekRange(weekStart) {
  const start = new Date(weekStart);
  if (Number.isNaN(start.getTime())) return '';
  return `${formatShortDate(start)} – ${formatShortDate(start.getTime() + 6 * DAY_MS)}`;
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormatter.format(date);
}

export function describeDuration(from, to) {
  const days = Math.floor(Math.abs(new Date(to) - new Date(from)) / DAY_MS);
  if (Number.isNaN(days)) return '';
  if (days === 0) return 'less than a day';
  if (days < 21) return `${days} day${days === 1 ? '' : 's'}`;
  return `${Math.round(days / 7)} weeks`;
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date);
}

export function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

export function todayInputValue(now = new Date()) {
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

export function formatSalaryRange(min, max) {
  const hasMin = typeof min === 'number';
  const hasMax = typeof max === 'number';
  if (hasMin && hasMax) return `${numberFormatter.format(min)} – ${numberFormatter.format(max)}`;
  if (hasMin) return `From ${numberFormatter.format(min)}`;
  if (hasMax) return `Up to ${numberFormatter.format(max)}`;
  return '—';
}

export function daysFromToday(value, now = new Date()) {
  const target = new Date(value);
  if (Number.isNaN(target.getTime())) return null;
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
  return Math.round((targetUtc - todayUtc) / DAY_MS);
}

export function describeDueDate(value, now = new Date()) {
  const days = daysFromToday(value, now);
  if (days === null) return '';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return days > 0 ? `In ${days} days` : `${Math.abs(days)} days ago`;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts.length > 1 ? parts[0][0] + parts.at(-1)[0] : (parts[0] ?? '?').slice(0, 2);
  return initials.toUpperCase();
}

export function applicationToFormValues(application) {
  return {
    company: application.company ?? '',
    role: application.role ?? '',
    status: application.status ?? 'applied',
    jobType: application.jobType ?? 'full-time',
    location: application.location ?? '',
    salaryMin: application.salaryMin ?? '',
    salaryMax: application.salaryMax ?? '',
    appliedDate: toDateInputValue(application.appliedDate),
    followUpDate: toDateInputValue(application.followUpDate),
    jobUrl: application.jobUrl ?? '',
    notes: application.notes ?? '',
  };
}

export function formValuesToPayload(values) {
  const toNumberOrNull = (value) => (String(value).trim() === '' ? null : Number(value));
  const toDateOrNull = (value) => (value ? value : null);
  return {
    company: values.company.trim(),
    role: values.role.trim(),
    status: values.status,
    jobType: values.jobType,
    location: values.location.trim(),
    salaryMin: toNumberOrNull(values.salaryMin),
    salaryMax: toNumberOrNull(values.salaryMax),
    appliedDate: toDateOrNull(values.appliedDate),
    followUpDate: toDateOrNull(values.followUpDate),
    jobUrl: values.jobUrl.trim(),
    notes: values.notes.trim(),
  };
}
