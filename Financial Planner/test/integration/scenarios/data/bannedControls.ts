// The banned-controls run the transactions app must pass once My Share renders
// by annotation. Design identifiers live here, the one place lint allows them.

/** The functional unit test the scenario executes, by its spec identifier. */
export const BANNED_CONTROLS_FUT = {
  ID: "FUT-022",
} as const;

/** The shared linter the module's lint chain runs, and the app it must find clean. */
export const BANNED_CONTROLS_RUN = {
  LINTER: "lintBannedControls.ts",
  APP_FOLDER: "app/transactions/",
} as const;
