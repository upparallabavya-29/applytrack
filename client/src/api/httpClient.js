import { getStoredToken } from '../utils/tokenStorage.js';

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || '/api';

const REQUEST_TIMEOUT_MS = 20_000;
const UNREACHABLE_MESSAGE = 'Cannot reach the ApplyTrack server. It may be restarting, or your connection may be down. Try again in a moment.';
const TIMEOUT_MESSAGE = 'The server took too long to respond. Please try again.';

export class HttpError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details ?? {};
  }
}

let handleUnauthorized = () => {};

export function setUnauthorizedHandler(handler) {
  handleUnauthorized = handler;
}

function buildUrl(path, query) {
  const url = `${API_BASE_URL}${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const queryString = params.toString();
  return queryString ? `${url}?${queryString}` : url;
}

export async function request(path, { method = 'GET', body, query, signal, timeoutMs = REQUEST_TIMEOUT_MS } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getStoredToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const timeout = AbortSignal.timeout(timeoutMs);
  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal && AbortSignal.any ? AbortSignal.any([signal, timeout]) : (signal ?? timeout),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') throw new HttpError(TIMEOUT_MESSAGE, 0);
    if (error.name === 'AbortError') throw error;
    throw new HttpError(UNREACHABLE_MESSAGE, 0);
  }

  if (response.status === 204) return null;
  const payload = await response.json().catch((error) => {
    if (error.name === 'TimeoutError') throw new HttpError(TIMEOUT_MESSAGE, 0);
    if (error.name === 'AbortError') throw error;
    return null;
  });

  if (!response.ok) {
    if (response.status === 401 && token && token === getStoredToken()) handleUnauthorized(payload?.error?.message);
    const fallback =
      response.status >= 500
        ? 'The server is not responding right now. Please try again in a moment.'
        : `Request failed with status ${response.status}.`;
    const message = payload?.error?.message ?? fallback;
    throw new HttpError(message, response.status, payload?.error?.details);
  }
  if (payload === null) throw new HttpError('The server sent an unexpected response. Please try again.', response.status);
  return payload;
}
