// The banned-controls gate the planner joins: the shared linters it runs, the
// script and chain step that run them, and the standards bullet that names it.

/** The shared linters the planner runs from its module root. */
export const SHARED_LINTERS = {
  BANNED_CONTROLS: "lintBannedControls.ts",
  DOC_CLAIMS: "lintDocClaims.ts",
} as const;

/** The npm script that runs the banned-controls linter, and the step the lint chain calls it by. */
export const BANNED_CONTROLS_SCRIPT = {
  NAME: "lint:banned-controls",
  CHAIN_STEP: "npm run lint:banned-controls",
} as const;

/** The shared standards file, the opening of its macros-only bullet, and the script it must name. */
export const MACROS_BULLET = {
  FILE: ["Standards (Documents)", "CODING_STANDARDS.md"],
  OPENING: "- **Macros and annotations only",
  NAMES: "`lint:banned-controls`",
} as const;

/** Where a module's approvals register would sit; the planner has none. */
export const APPROVALS_REGISTER = ["design", "BANNED_CONTROL_APPROVALS.json"] as const;
