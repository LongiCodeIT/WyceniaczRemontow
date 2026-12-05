import "server-only";

import { cookies } from "next/headers";

import {
  PENDING_LOGIN_EMAIL_COOKIE,
  PENDING_LOGIN_EMAIL_MAX_AGE_SECONDS,
  secureCookieDefaults,
} from "./session-cookies";

// Remembers which address the code was sent to between the e-mail step and the code step,
// so the address never has to travel in the URL.

export async function setPendingLoginEmail(email: string): Promise<void> {
  (await cookies()).set(PENDING_LOGIN_EMAIL_COOKIE, email, {
    ...secureCookieDefaults,
    maxAge: PENDING_LOGIN_EMAIL_MAX_AGE_SECONDS,
  });
}

export async function getPendingLoginEmail(): Promise<string | null> {
  return (await cookies()).get(PENDING_LOGIN_EMAIL_COOKIE)?.value ?? null;
}

export async function clearPendingLoginEmail(): Promise<void> {
  (await cookies()).delete(PENDING_LOGIN_EMAIL_COOKIE);
}
