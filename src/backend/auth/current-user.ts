import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { routes } from "@/shared/routes";

import { getSessionUser, type SessionUser } from "./sessions";

// Cached per request, so several components can ask for the user with a single database query.
export const getCurrentUser = cache(getSessionUser);

// The real authorization check. Use it in every protected page, layout and Server Action;
// the redirect in src/proxy.ts is only an optimistic shortcut.
export async function requireCurrentUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);
  return user;
}
