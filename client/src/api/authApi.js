import { request } from './httpClient.js';

export async function register({ name, email, password }) {
  const { data } = await request('/auth/register', { method: 'POST', body: { name, email, password } });
  return data;
}

export async function login({ email, password }) {
  const { data } = await request('/auth/login', { method: 'POST', body: { email, password } });
  return data;
}

export function logout() {
  return request('/auth/logout', { method: 'POST' });
}

export async function fetchCurrentUser({ signal } = {}) {
  const { data } = await request('/auth/me', { signal });
  return data.user;
}

export async function updateProfile({ name }) {
  const { data } = await request('/auth/me', { method: 'PATCH', body: { name } });
  return data.user;
}

export async function changePassword({ currentPassword, newPassword }) {
  const { data } = await request('/auth/me/password', { method: 'PATCH', body: { currentPassword, newPassword } });
  return data;
}

export function deleteAccount({ password }) {
  return request('/auth/me', { method: 'DELETE', body: { password } });
}
