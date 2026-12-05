"use server";

// Server Actions are the only part of the backend that frontend code may import (enforced by ESLint).

import { redirect } from "next/navigation";
import { z } from "zod";

import { createCompanyWithOwner, findAccountByEmail } from "@/backend/accounts/accounts";
import { routes } from "@/shared/routes";
import {
  loginSchema,
  registerSchema,
  verifyCodeSchema,
  type AuthFormState,
} from "@/shared/validation/auth";

import { runAfterResponse } from "./after-response";
import { requestLoginCode, resendLoginCode, verifyLoginCode } from "./login-codes";
import { clearPendingLoginEmail, getPendingLoginEmail, setPendingLoginEmail } from "./pending-login";
import { createSession, deleteCurrentSession } from "./sessions";

function fieldErrorsFrom(error: z.ZodError): AuthFormState["fieldErrors"] {
  const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  return Object.fromEntries(Object.entries(flat).map(([field, messages]) => [field, messages?.[0]]));
}

// Responses never reveal whether an account exists for the address (no user enumeration):
// - the account lookup, storing the code and sending the e-mail run after the response
//   (runAfterResponse), so the response time is the same for known and unknown addresses;
// - rate-limit results are never shown: codes are only stored for known addresses, so a
//   "wait a minute" message would itself reveal the account. A rate-limited request simply
//   sends no new code; the previous one stays valid.
export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };
  const { email } = parsed.data;

  runAfterResponse("send login code", async () => {
    if (await findAccountByEmail(email)) {
      await requestLoginCode({ email, purpose: "login" });
    }
  });

  await setPendingLoginEmail(email);
  redirect(routes.verifyCode);
}

export async function registerAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    companyName: formData.get("companyName"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };
  const { email, companyName } = parsed.data;

  // Runs after the response, for the same reasons as in loginAction.
  // Existing account: send a normal login code instead of creating a second company.
  runAfterResponse("send registration code", async () => {
    if (await findAccountByEmail(email)) {
      await requestLoginCode({ email, purpose: "login" });
    } else {
      await requestLoginCode({ email, purpose: "register", companyName });
    }
  });

  await setPendingLoginEmail(email);
  redirect(routes.verifyCode);
}

export async function verifyCodeAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = await getPendingLoginEmail();
  if (!email) return { error: "Sesja logowania wygasła. Podaj adres e-mail jeszcze raz." };

  const parsed = verifyCodeSchema.safeParse({ code: formData.get("code") });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };

  const result = await verifyLoginCode(email, parsed.data.code);
  if (!result.ok) {
    const messages = {
      invalid: "Nieprawidłowy kod. Sprawdź wiadomość i spróbuj ponownie.",
      expired: "Kod wygasł albo jest nieaktualny. Wyślij nowy kod.",
      locked: "Zbyt wiele błędnych prób. Wyślij nowy kod.",
    } as const;
    return { error: messages[result.reason] };
  }

  let account = await findAccountByEmail(email);
  if (!account) {
    if (result.purpose !== "register" || !result.companyName) {
      return { error: "Nie znaleziono konta dla tego adresu. Załóż konto." };
    }
    account = await createCompanyWithOwner({ email, companyName: result.companyName });
  }

  await createSession(account.userId);
  await clearPendingLoginEmail();
  redirect(routes.quotes);
}

export async function resendCodeAction(): Promise<AuthFormState> {
  const email = await getPendingLoginEmail();
  if (!email) return { error: "Sesja logowania wygasła. Podaj adres e-mail jeszcze raz." };

  // The same answer, after the same time, whether a code was sent, the address is unknown
  // or the rate limit was hit (see the comment above loginAction).
  runAfterResponse("resend login code", async () => {
    await resendLoginCode(email);
  });
  return {
    info: "Jeśli konto istnieje, wysłaliśmy nowy kod. Kod można wysłać raz na minutę, najwyżej 5 razy na godzinę.",
  };
}

export async function logoutAction(): Promise<void> {
  await deleteCurrentSession();
  redirect(routes.login);
}
