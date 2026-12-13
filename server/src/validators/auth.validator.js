import { EMAIL_PATTERN, checkString, isBlank, isPlainObject } from './rules.js';

export const PASSWORD_RULES = Object.freeze({ min: 8, max: 128 });

function checkEmail(value) {
  if (isBlank(value)) return 'Email is required.';
  if (typeof value !== 'string' || !EMAIL_PATTERN.test(value.trim()) || value.length > 254) {
    return 'Enter a valid email address.';
  }
  return null;
}

function checkNewPassword(password) {
  if (isBlank(password)) return 'Password is required.';
  if (typeof password !== 'string') return 'Password must be text.';
  if (password.length < PASSWORD_RULES.min || password.length > PASSWORD_RULES.max) {
    return `Password must be ${PASSWORD_RULES.min} to ${PASSWORD_RULES.max} characters.`;
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

const checkName = (name) => checkString(name, { label: 'Name', required: true, min: 2, max: 60 });

export function validateRegister(body) {
  if (!isPlainObject(body)) return { value: null, errors: { body: 'Request body must be a JSON object.' } };

  const errors = {};
  const nameError = checkName(body.name);
  if (nameError) errors.name = nameError;

  const emailError = checkEmail(body.email);
  if (emailError) errors.email = emailError;

  const { password } = body;
  const passwordError = checkNewPassword(password);
  if (passwordError) errors.password = passwordError;

  if (Object.keys(errors).length > 0) return { value: null, errors };
  return {
    value: { name: body.name.trim(), email: body.email.trim().toLowerCase(), password },
    errors,
  };
}

export function validateLogin(body) {
  if (!isPlainObject(body)) return { value: null, errors: { body: 'Request body must be a JSON object.' } };

  const errors = {};
  const emailError = checkEmail(body.email);
  if (emailError) errors.email = emailError;
  if (isBlank(body.password) || typeof body.password !== 'string') errors.password = 'Password is required.';

  if (Object.keys(errors).length > 0) return { value: null, errors };
  return { value: { email: body.email.trim().toLowerCase(), password: body.password }, errors };
}

const isPresentString = (value) => typeof value === 'string' && value !== '';

export function validateProfileUpdate(body) {
  if (!isPlainObject(body)) return { value: null, errors: { body: 'Request body must be a JSON object.' } };
  const nameError = checkName(body.name);
  return nameError ? { value: null, errors: { name: nameError } } : { value: { name: body.name.trim() }, errors: {} };
}

export function validatePasswordChange(body) {
  if (!isPlainObject(body)) return { value: null, errors: { body: 'Request body must be a JSON object.' } };

  const errors = {};
  if (!isPresentString(body.currentPassword)) errors.currentPassword = 'Current password is required.';
  const newPasswordError = checkNewPassword(body.newPassword);
  if (newPasswordError) errors.newPassword = newPasswordError.replace('Password', 'New password');
  else if (body.newPassword === body.currentPassword) {
    errors.newPassword = 'New password must be different from the current one.';
  }

  if (Object.keys(errors).length > 0) return { value: null, errors };
  return { value: { currentPassword: body.currentPassword, newPassword: body.newPassword }, errors };
}

export function validateAccountDeletion(body) {
  if (!isPlainObject(body)) return { value: null, errors: { body: 'Request body must be a JSON object.' } };
  if (!isPresentString(body.password)) return { value: null, errors: { password: 'Password is required.' } };
  return { value: { password: body.password }, errors: {} };
}
