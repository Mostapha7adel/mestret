import type { AuthSession, AuthUser } from '@/app/types';

const ACCESS_TOKEN_KEY = 'mestric_access_token';
const REFRESH_TOKEN_KEY = 'mestric_refresh_token';
const USER_KEY = 'mestric_user';
const SESSION_CLEARED_EVENT = 'mestric_session_cleared';

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setSession(session: AuthSession): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function clearSessionStorage(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(SESSION_CLEARED_EVENT));
}

export function onSessionCleared(handler: () => void): () => void {
  window.addEventListener(SESSION_CLEARED_EVENT, handler);
  return () => window.removeEventListener(SESSION_CLEARED_EVENT, handler);
}
