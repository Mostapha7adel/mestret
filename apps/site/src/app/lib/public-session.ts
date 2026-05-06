import type { PublicAuthSession } from "./public-api";

const PUBLIC_ACCESS_TOKEN_KEY = "mstret-public-access-token";
const PUBLIC_REFRESH_TOKEN_KEY = "mstret-public-refresh-token";

export function getPublicAccessToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(PUBLIC_ACCESS_TOKEN_KEY);
}

export function getPublicRefreshToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(PUBLIC_REFRESH_TOKEN_KEY);
}

export function setPublicSession(session: PublicAuthSession) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(PUBLIC_ACCESS_TOKEN_KEY, session.accessToken);
  window.localStorage.setItem(PUBLIC_REFRESH_TOKEN_KEY, session.refreshToken);
}

export function clearPublicSession() {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem(PUBLIC_ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(PUBLIC_REFRESH_TOKEN_KEY);
}

