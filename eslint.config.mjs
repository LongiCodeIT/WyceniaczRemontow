import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Layer boundaries (see CLAUDE.md, "Struktura projektu"):
//   app/      -> may import frontend, backend, shared (composition layer)
//   frontend/ -> may import shared and backend Server Actions (backend/**/actions) only
//   backend/  -> may import shared only
//   shared/   -> imports no other layer
const restrictLayers = (files, patterns) => ({
  files,
  rules: {
    "no-restricted-imports": ["error", { patterns }],
  },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  restrictLayers(
    ["src/frontend/**"],
    [
      {
        regex: "^@/backend/(?!(?:.+/)?actions$)",
        message: "Frontend may only import Server Actions from the backend (backend/**/actions.ts).",
      },
      { group: ["@/app/**"], message: "Frontend must not import from app/ (routing layer)." },
    ],
  ),
  restrictLayers(
    ["src/backend/**"],
    [{ group: ["@/frontend/**", "@/app/**"], message: "Backend must not import UI or routing code." }],
  ),
  restrictLayers(
    ["src/shared/**"],
    [{ group: ["@/frontend/**", "@/backend/**", "@/app/**"], message: "shared/ must not depend on other layers." }],
  ),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
