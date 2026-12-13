import { todayInputValue } from '../utils/format.js';
import { request } from './httpClient.js';

const BASE_PATH = '/applications';

export function listApplications(params, { signal } = {}) {
  return request(BASE_PATH, { query: params, signal });
}

export async function getApplication(id, { signal } = {}) {
  const { data } = await request(`${BASE_PATH}/${id}`, { signal });
  return data;
}

export async function getApplicationStats({ signal } = {}) {
  const { data } = await request(`${BASE_PATH}/stats`, { query: { today: todayInputValue() }, signal });
  return data;
}

export async function createApplication(payload) {
  const { data } = await request(BASE_PATH, { method: 'POST', body: payload });
  return data;
}

export async function updateApplication(id, changes) {
  const { data } = await request(`${BASE_PATH}/${id}`, { method: 'PATCH', body: changes });
  return data;
}

export function deleteApplication(id) {
  return request(`${BASE_PATH}/${id}`, { method: 'DELETE' });
}
