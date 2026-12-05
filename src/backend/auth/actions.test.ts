import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { findAccountByEmail } from "@/backend/accounts/accounts";
import { routes } from "@/shared/routes";

import { loginAction, registerAction, resendCodeAction } from "./actions";
import { requestLoginCode, resendLoginCode } from "./login-codes";
import { getPendingLoginEmail, setPendingLoginEmail } from "./pending-login";

// Work passed to after() is collected here instead of running, so tests can check
// what happens before the response (the action itself) and after it (runAfterResponseTasks).
const afterResponseTasks: Array<() => Promise<unknown>> = [];

vi.mock("next/server", () => ({
  after: (task: () => Promise<unknown>) => {
    afterResponseTasks.push(task);
  },
}));

// The real redirect() throws to stop the action; the test version does the same.
class RedirectError extends Error {
  constructor(readonly url: string) {
    super(`redirect to ${url}`);
  }
}
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new RedirectError(url);
  },
}));

vi.mock("@/backend/accounts/accounts", () => ({
  findAccountByEmail: vi.fn(),
  createCompanyWithOwner: vi.fn(),
}));
vi.mock("./login-codes", () => ({
  requestLoginCode: vi.fn(),
  resendLoginCode: vi.fn(),
  verifyLoginCode: vi.fn(),
}));
vi.mock("./pending-login", () => ({
  setPendingLoginEmail: vi.fn(),
  getPendingLoginEmail: vi.fn(),
  clearPendingLoginEmail: vi.fn(),
}));
vi.mock("./sessions", () => ({
  createSession: vi.fn(),
  deleteCurrentSession: vi.fn(),
}));

const KNOWN_EMAIL = "znany@example.com";
const UNKNOWN_EMAIL = "nieznany@example.com";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

async function runAfterResponseTasks(): Promise<void> {
  for (const task of afterResponseTasks.splice(0)) await task();
}

beforeEach(() => {
  afterResponseTasks.length = 0;
  vi.mocked(findAccountByEmail).mockImplementation(async (email) =>
    email === KNOWN_EMAIL ? { userId: "user-1", companyId: "company-1" } : null,
  );
  vi.mocked(requestLoginCode).mockResolvedValue({ ok: true });
});

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("loginAction", () => {
  it("returns a field error for an invalid e-mail and schedules nothing", async () => {
    const state = await loginAction({}, form({ email: "not-an-email" }));

    expect(state.fieldErrors?.email).toBeDefined();
    expect(afterResponseTasks).toHaveLength(0);
  });

  it.each([KNOWN_EMAIL, UNKNOWN_EMAIL])(
    "answers %s without touching accounts or codes before the response",
    async (email) => {
      await expect(loginAction({}, form({ email }))).rejects.toEqual(new RedirectError(routes.verifyCode));

      expect(setPendingLoginEmail).toHaveBeenCalledWith(email);
      expect(findAccountByEmail).not.toHaveBeenCalled();
      expect(requestLoginCode).not.toHaveBeenCalled();
      expect(afterResponseTasks).toHaveLength(1);
    },
  );

  it("sends a login code after the response for a known address", async () => {
    await loginAction({}, form({ email: KNOWN_EMAIL })).catch(() => {});
    await runAfterResponseTasks();

    expect(requestLoginCode).toHaveBeenCalledWith({ email: KNOWN_EMAIL, purpose: "login" });
  });

  it("sends nothing after the response for an unknown address", async () => {
    await loginAction({}, form({ email: UNKNOWN_EMAIL })).catch(() => {});
    await runAfterResponseTasks();

    expect(findAccountByEmail).toHaveBeenCalledWith(UNKNOWN_EMAIL);
    expect(requestLoginCode).not.toHaveBeenCalled();
  });
});

describe("registerAction", () => {
  const companyName = "Remonty Przykładowe";

  it.each([KNOWN_EMAIL, UNKNOWN_EMAIL])("answers %s without touching accounts or codes", async (email) => {
    await expect(registerAction({}, form({ email, companyName }))).rejects.toEqual(
      new RedirectError(routes.verifyCode),
    );

    expect(findAccountByEmail).not.toHaveBeenCalled();
    expect(requestLoginCode).not.toHaveBeenCalled();
    expect(afterResponseTasks).toHaveLength(1);
  });

  it("sends a registration code for a new address", async () => {
    await registerAction({}, form({ email: UNKNOWN_EMAIL, companyName })).catch(() => {});
    await runAfterResponseTasks();

    expect(requestLoginCode).toHaveBeenCalledWith({ email: UNKNOWN_EMAIL, purpose: "register", companyName });
  });

  it("sends a login code instead of registering an existing address", async () => {
    await registerAction({}, form({ email: KNOWN_EMAIL, companyName })).catch(() => {});
    await runAfterResponseTasks();

    expect(requestLoginCode).toHaveBeenCalledWith({ email: KNOWN_EMAIL, purpose: "login" });
  });
});

describe("resendCodeAction", () => {
  it("asks for the e-mail again when the login step has expired", async () => {
    vi.mocked(getPendingLoginEmail).mockResolvedValue(null);

    const state = await resendCodeAction();

    expect(state.error).toBeDefined();
    expect(afterResponseTasks).toHaveLength(0);
  });

  it("answers the same way for every result and resends after the response", async () => {
    vi.mocked(getPendingLoginEmail).mockResolvedValue(KNOWN_EMAIL);
    vi.mocked(resendLoginCode).mockResolvedValue({ ok: false, reason: "too_soon" });

    const state = await resendCodeAction();

    expect(state).toEqual({ info: expect.stringContaining("Jeśli konto istnieje") });
    expect(resendLoginCode).not.toHaveBeenCalled();
    await runAfterResponseTasks();
    expect(resendLoginCode).toHaveBeenCalledWith(KNOWN_EMAIL);
  });
});

describe("failures after the response", () => {
  it("are logged without the e-mail address and do not throw", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const smtpError = Object.assign(new Error(`Recipient ${KNOWN_EMAIL} rejected`), { code: "EENVELOPE" });
    vi.mocked(requestLoginCode).mockRejectedValue(smtpError);

    await loginAction({}, form({ email: KNOWN_EMAIL })).catch(() => {});
    await expect(runAfterResponseTasks()).resolves.toBeUndefined();

    expect(consoleError).toHaveBeenCalledOnce();
    const logged = consoleError.mock.calls[0].join(" ");
    expect(logged).toContain("EENVELOPE");
    expect(logged).not.toContain(KNOWN_EMAIL);
  });
});
