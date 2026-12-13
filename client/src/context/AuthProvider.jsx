import { useCallback, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/authApi.js';
import { setUnauthorizedHandler } from '../api/httpClient.js';
import {
  TOKEN_STORAGE_KEY,
  clearStoredToken,
  getStoredToken,
  storeToken,
} from '../utils/tokenStorage.js';
import { AuthContext } from './contexts.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (getStoredToken() ? 'loading' : 'guest'));
  const [error, setError] = useState(null);
  const [restoreAttempt, setRestoreAttempt] = useState(0);
  const [notice, setNotice] = useState(null);

  const endSession = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setError(null);
    setNotice(null);
    setStatus('guest');
  }, []);

  const logout = useCallback(() => {
    if (getStoredToken()) authApi.logout().catch(() => {});
    endSession();
  }, [endSession]);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      endSession();
      setNotice(message || 'Your session has ended. Please log in again.');
    });
  }, [endSession]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== TOKEN_STORAGE_KEY || event.oldValue === event.newValue) return;
      if (!event.newValue) endSession();
      else window.location.reload();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [endSession]);

  useEffect(() => {
    if (!getStoredToken()) return undefined;
    const controller = new AbortController();
    authApi
      .fetchCurrentUser({ signal: controller.signal })
      .then((currentUser) => {
        setUser(currentUser);
        setStatus('authenticated');
      })
      .catch((requestError) => {
        if (requestError.name === 'AbortError') return;
        if (requestError.status !== 401) {
          setError(requestError.message);
          setStatus('error');
        }
      });
    return () => controller.abort();
  }, [restoreAttempt]);

  const startSession = useCallback(({ user: sessionUser, token }) => {
    storeToken(token);
    setUser(sessionUser);
    setError(null);
    setNotice(null);
    setStatus('authenticated');
  }, []);

  const login = useCallback(async (credentials) => startSession(await authApi.login(credentials)), [startSession]);
  const register = useCallback(async (details) => startSession(await authApi.register(details)), [startSession]);
  const updateUser = useCallback((nextUser) => setUser(nextUser), []);
  const replaceSession = startSession;

  const retry = useCallback(() => {
    setStatus('loading');
    setRestoreAttempt((attempt) => attempt + 1);
  }, []);

  const value = useMemo(
    () => ({ user, status, error, notice, login, register, logout, endSession, retry, updateUser, replaceSession }),
    [user, status, error, notice, login, register, logout, endSession, retry, updateUser, replaceSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
