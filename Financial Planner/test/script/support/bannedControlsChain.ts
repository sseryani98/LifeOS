// Runs the shared linters from the planner's root, as its npm scripts do, and
// reads the package.json and standards bullet the gate is wired through.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { APPROVALS_REGISTER, MACROS_BULLET } from "../data/bannedControlsChain.js";

/** What one linter run left behind. */
export interface LinterRun {
  status: number | null;
  output: string;
}

/** The module root every shared linter roots at. */
const MODULE_ROOT = join(__dirname, "..", "..", "..");

/** The repo root, which holds the shared linters and standards. */
const REPO_ROOT = join(MODULE_ROOT, "..");

/** A finding as the banned-controls linter prints it: path, line, control, then an arrow. */
const FINDING_LINE = /^(.+?):(\d+)\s+(\S+)\s+→/;

/**
 * Runs one shared linter from the module root.
 * @param linter The linter's file name.
 * @returns Its exit status and printed output.
 */
export const runSharedLinter = (linter: string): LinterRun => {
  const run = spawnSync(
    process.execPath,
    [require.resolve("tsx/cli"), join(REPO_ROOT, "Standards (Technical + Linting)", "scripts", linter)],
    { cwd: MODULE_ROOT, encoding: "utf8" },
  );
  return { status: run.status, output: `${run.stdout ?? ""}${run.stderr ?? ""}` };
};

/**
 * Reads the finding lines a banned-controls run printed.
 * @param run The linter run.
 * @returns Each finding line, trimmed.
 */
export const readFindingLines = (run: LinterRun): string[] => {
  return run.output
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => FINDING_LINE.test(line));
};

/**
 * Tells whether the run reached its closing line, so a crash cannot read as clean.
 * @param run The linter run.
 * @returns Whether the all-clear or the tally was printed.
 */
export const reachedSummary = (run: LinterRun): boolean => {
  return /No (unapproved )?banned controls found\.|Found \d+ banned control\(s\)/.test(run.output);
};

/**
 * Reads the module's npm scripts.
 * @returns Script body by name.
 */
export const readModuleScripts = (): Record<string, string> => {
  const manifest = JSON.parse(readFileSync(join(MODULE_ROOT, "package.json"), "utf8")) as {
    scripts?: Record<string, string>;
  };
  return manifest.scripts ?? {};
};

/**
 * Tells whether the module holds an approvals register.
 * @returns Whether the register file exists.
 */
export const holdsApprovalsRegister = (): boolean => {
  return existsSync(join(MODULE_ROOT, ...APPROVALS_REGISTER));
};

/**
 * Reads the macros-only bullet of the shared standards.
 * @returns The bullet's line, or an empty string when it is gone.
 */
export const readMacrosBullet = (): string => {
  const text = readFileSync(join(REPO_ROOT, ...MACROS_BULLET.FILE), "utf8");
  return text.split(/\r?\n/).find(line => line.startsWith(MACROS_BULLET.OPENING)) ?? "";
};
