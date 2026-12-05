import "server-only";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

import { and, count, desc, eq, gt, isNull, lt, sql } from "drizzle-orm";

import { getDb } from "@/backend/db/client";
import { loginCodes, type LoginCodePurpose } from "@/backend/db/schema";
import { sendLoginCodeEmail } from "@/backend/mail/mailer";
import { LOGIN_CODE_LENGTH } from "@/shared/validation/auth";

const CODE_VALID_MINUTES = 10;
const MAX_FAILED_ATTEMPTS = 5;
const MIN_SECONDS_BETWEEN_CODES = 60;
const MAX_CODES_PER_HOUR = 5;

export type RequestCodeResult = { ok: true } | { ok: false; reason: "too_soon" | "too_many" };

export type VerifyCodeResult =
  | { ok: true; purpose: LoginCodePurpose; companyName: string | null }
  | { ok: false; reason: "invalid" | "expired" | "locked" };

function hashCode(email: string, code: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not set (see .env.example).");
  }
  return createHmac("sha256", secret).update(`${email}:${code}`).digest("hex");
}

function generateCode(): string {
  return randomInt(0, 10 ** LOGIN_CODE_LENGTH)
    .toString()
    .padStart(LOGIN_CODE_LENGTH, "0");
}

async function checkRateLimit(email: string): Promise<RequestCodeResult> {
  const db = getDb();
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const [{ codesLastHour }] = await db
    .select({ codesLastHour: count() })
    .from(loginCodes)
    .where(and(eq(loginCodes.email, email), gt(loginCodes.createdAt, oneHourAgo)));
  if (codesLastHour >= MAX_CODES_PER_HOUR) return { ok: false, reason: "too_many" };

  const [latest] = await db
    .select({ createdAt: loginCodes.createdAt })
    .from(loginCodes)
    .where(eq(loginCodes.email, email))
    .orderBy(desc(loginCodes.createdAt))
    .limit(1);
  if (latest && Date.now() - latest.createdAt.getTime() < MIN_SECONDS_BETWEEN_CODES * 1000) {
    return { ok: false, reason: "too_soon" };
  }

  return { ok: true };
}

export async function requestLoginCode(params: {
  email: string;
  purpose: LoginCodePurpose;
  companyName?: string;
}): Promise<RequestCodeResult> {
  const { email, purpose, companyName } = params;
  const rateLimit = await checkRateLimit(email);
  if (!rateLimit.ok) return rateLimit;

  const code = generateCode();
  const now = new Date();
  const db = getDb();

  await db.transaction(async (tx) => {
    // Only the newest code for an address stays valid.
    await tx
      .update(loginCodes)
      .set({ consumedAt: now })
      .where(and(eq(loginCodes.email, email), isNull(loginCodes.consumedAt)));
    await tx.insert(loginCodes).values({
      email,
      codeHash: hashCode(email, code),
      purpose,
      companyName: companyName ?? null,
      expiresAt: new Date(now.getTime() + CODE_VALID_MINUTES * 60 * 1000),
    });
  });

  await sendLoginCodeEmail(email, code, CODE_VALID_MINUTES);
  return { ok: true };
}

// Sends a new code with the same purpose as the last one (used by "send again").
export async function resendLoginCode(email: string): Promise<RequestCodeResult | { ok: false; reason: "no_previous_code" }> {
  const [latest] = await getDb()
    .select({ purpose: loginCodes.purpose, companyName: loginCodes.companyName })
    .from(loginCodes)
    .where(eq(loginCodes.email, email))
    .orderBy(desc(loginCodes.createdAt))
    .limit(1);
  if (!latest) return { ok: false, reason: "no_previous_code" };

  return requestLoginCode({ email, purpose: latest.purpose, companyName: latest.companyName ?? undefined });
}

export async function verifyLoginCode(email: string, code: string): Promise<VerifyCodeResult> {
  const db = getDb();
  const now = new Date();

  const [active] = await db
    .select()
    .from(loginCodes)
    .where(and(eq(loginCodes.email, email), isNull(loginCodes.consumedAt), gt(loginCodes.expiresAt, now)))
    .orderBy(desc(loginCodes.createdAt))
    .limit(1);
  if (!active) return { ok: false, reason: "expired" };

  // Count the attempt before comparing, in one conditional UPDATE. Reading the counter and
  // writing it back later would let parallel requests all pass the check and exceed the limit.
  // A successful attempt is counted too; that is harmless, because it consumes the code.
  const reserved = await db
    .update(loginCodes)
    .set({ failedAttempts: sql`${loginCodes.failedAttempts} + 1` })
    .where(
      and(
        eq(loginCodes.id, active.id),
        isNull(loginCodes.consumedAt),
        lt(loginCodes.failedAttempts, MAX_FAILED_ATTEMPTS),
      ),
    )
    .returning({ id: loginCodes.id });
  if (reserved.length === 0) return { ok: false, reason: "locked" };

  const expected = Buffer.from(active.codeHash, "hex");
  const actual = Buffer.from(hashCode(email, code), "hex");
  if (!timingSafeEqual(expected, actual)) return { ok: false, reason: "invalid" };

  // Conditional update: if two requests race with the same code, only one consumes it.
  const consumed = await db
    .update(loginCodes)
    .set({ consumedAt: now })
    .where(and(eq(loginCodes.id, active.id), isNull(loginCodes.consumedAt)))
    .returning({ id: loginCodes.id });
  if (consumed.length === 0) return { ok: false, reason: "expired" };

  return { ok: true, purpose: active.purpose, companyName: active.companyName };
}
