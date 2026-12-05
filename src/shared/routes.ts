export const routes = {
  home: "/",
  login: "/login",
  verifyCode: "/login/verify",
  register: "/register",
  quotes: "/quotes",
} as const;

// Paths that require a signed-in user. Checked optimistically in src/proxy.ts
// and enforced on the server by requireCurrentUser().
export const protectedPathPrefixes = [routes.quotes] as const;
