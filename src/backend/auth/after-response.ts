import "server-only";

import { after } from "next/server";

// Runs work after the response has been sent. Used where the response time must not depend
// on whether an account exists (database writes and sending an e-mail take noticeably longer).
// The user never sees a failure here, so it is logged; only the error name and code are logged,
// because error messages (e.g. from SMTP) can contain the e-mail address.
export function runAfterResponse(taskName: string, task: () => Promise<unknown>): void {
  after(async () => {
    try {
      await task();
    } catch (error) {
      console.error(`Background task "${taskName}" failed:`, describeError(error));
    }
  });
}

function describeError(error: unknown): string {
  if (!(error instanceof Error)) return "non-Error value thrown";
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" ? `${error.name} (${code})` : error.name;
}
