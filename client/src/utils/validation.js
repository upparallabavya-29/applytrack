import { APPLICATION_STATUSES, FIELD_LIMITS, JOB_TYPES } from '../constants/application.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATUS_VALUES = APPLICATION_STATUSES.map((status) => status.value);
const JOB_TYPE_VALUES = JOB_TYPES.map((type) => type.value);

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';

function emailError(email) {
  if (isBlank(email)) return 'Email is required.';
  return EMAIL_PATTERN.test(email.trim()) && email.trim().length <= 254 ? null : 'Enter a valid email address.';
}

export function passwordError(password) {
  if (isBlank(password)) return 'Password is required.';
  if (password.length < 8 || password.length > 128) return 'Password must be 8 to 128 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

const compact = (errors) => Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

function nameError(name) {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return 'Name is required.';
  return trimmed.length < 2 || trimmed.length > 60 ? 'Name must be 2 to 60 characters.' : null;
}

export function validateLoginForm({ email, password }) {
  return compact({
    email: emailError(email),
    password: isBlank(password) ? 'Password is required.' : null,
  });
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  return compact({
    name: nameError(name),
    email: emailError(email),
    password: passwordError(password),
    confirmPassword: confirmPassword !== password ? 'Passwords do not match.' : null,
  });
}

export function validateProfileForm({ name }) {
  return compact({ name: nameError(name) });
}

export function validatePasswordForm({ currentPassword, newPassword, confirmPassword }) {
  const newError = passwordError(newPassword);
  return compact({
    currentPassword: isBlank(currentPassword) ? 'Current password is required.' : null,
    newPassword: newError
      ? newError.replace('Password', 'New password')
      : newPassword === currentPassword
        ? 'New password must be different from the current one.'
        : null,
    confirmPassword: confirmPassword !== newPassword ? 'Passwords do not match.' : null,
  });
}

export function validateDeleteAccountForm({ password }) {
  return compact({ password: isBlank(password) ? 'Password is required.' : null });
}

function textError(value, label, { required = false, max }) {
  if (isBlank(value)) return required ? `${label} is required.` : null;
  return String(value).trim().length > max ? `${label} must be at most ${max} characters.` : null;
}

function salaryError(value, label) {
  if (isBlank(value)) return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return `${label} must be a number.`;
  if (number < 0 || number > FIELD_LIMITS.salary) {
    return `${label} must be between 0 and ${FIELD_LIMITS.salary.toLocaleString('en-US')}.`;
  }
  return null;
}

function dateError(value, label) {
  if (isBlank(value)) return null;
  const date = new Date(value);
  const year = date.getUTCFullYear();
  return Number.isNaN(date.getTime()) || year < 1970 || year > 2100 ? `${label} must be a valid date.` : null;
}

function urlError(value) {
  if (isBlank(value)) return null;
  try {
    const url = new URL(String(value).trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('bad protocol');
  } catch {
    return 'Enter a full link starting with http:// or https://';
  }
  return String(value).trim().length > FIELD_LIMITS.jobUrl ? 'Job link is too long.' : null;
}

export function validateApplicationForm(values) {
  const errors = {
    company: textError(values.company, 'Company', { required: true, max: FIELD_LIMITS.company }),
    role: textError(values.role, 'Role', { required: true, max: FIELD_LIMITS.role }),
    location: textError(values.location, 'Location', { max: FIELD_LIMITS.location }),
    notes: textError(values.notes, 'Notes', { max: FIELD_LIMITS.notes }),
    status: STATUS_VALUES.includes(values.status) ? null : 'Choose a status.',
    jobType: JOB_TYPE_VALUES.includes(values.jobType) ? null : 'Choose a job type.',
    salaryMin: salaryError(values.salaryMin, 'Minimum salary'),
    salaryMax: salaryError(values.salaryMax, 'Maximum salary'),
    appliedDate: dateError(values.appliedDate, 'Applied date'),
    followUpDate: dateError(values.followUpDate, 'Follow-up date'),
    jobUrl: urlError(values.jobUrl),
  };

  if (
    !errors.salaryMin &&
    !errors.salaryMax &&
    !isBlank(values.salaryMin) &&
    !isBlank(values.salaryMax) &&
    Number(values.salaryMax) < Number(values.salaryMin)
  ) {
    errors.salaryMax = 'Maximum salary cannot be lower than minimum salary.';
  }

  return compact(errors);
}
