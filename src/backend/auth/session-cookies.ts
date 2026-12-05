// Cookie names and options shared by the backend and src/proxy.ts.
// No "server-only" here: proxy.ts imports SESSION_COOKIE to check for a session optimistically.

export const SESSION_COOKIE = "session";
export const PENDING_LOGIN_EMAIL_COOKIE = "pending_login_email";

export const SESSION_DURATION_DAYS = 30;
export const PENDING_LOGIN_EMAIL_MAX_AGE_SECONDS = 15 * 60;

export const secureCookieDefaults = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;
