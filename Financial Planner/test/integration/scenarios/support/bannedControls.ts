// Runs the shared banned-controls linter from the module root, as the module's
// lint chain does, and splits its report into findings so a spec can ask which
// app they sit in.

import { spawnSync } from "node:child_process";
import { join } from "node:path";

import { BANNED_CONTROLS_RUN } from "../data/bannedControls.js";

/** One banned control the linter reported, its path with forward slashes. */
export interface BannedControlFinding {
  path: string;
  line: number;
  control: string;
}

/** What one linter run reported. */
export interface BannedControlsReport {
  completed: boolean;
  findings: BannedControlFinding[];
}

/** The module the linter roots at when its npm script runs it. */
const MODULE_ROOT = join(__dirname, "..", "..", "..", "..");

/** A finding as the linter prints it: path, line, control, then the remedy after an arrow. */
const FINDING_LINE = /^(.+?):(\d+)\s+(\S+)\s+→/;

/**
 * The closing line a run prints only once it scanned every file: the tally when
 * it found any, else its all-clear, so a clean module still counts as completed.
 */
const SUMMARY_LINE =
  /^(Found \d+ banned control\(s\)|No (unapproved )?banned controls found\.)/;

/**
 * Runs the banned-controls linter over this module.
 * @returns Whether the run reached its tally, and every finding it printed.
 */
export const runBannedControlsLinter = (): BannedControlsReport => {
  const run = spawnSync(
    process.execPath,
    [
      require.resolve("tsx/cli"),
      join(
        MODULE_ROOT,
        "..",
        "Standards (Technical + Linting)",
        "scripts",
        BANNED_CONTROLS_RUN.LINTER,
      ),
    ],
    { cwd: MODULE_ROOT, encoding: "utf8" },
  );
  const lines = (run.stdout ?? "").split(/\r?\n/).map(line => line.trim());
  const findings = lines.flatMap(line => {
    const match = FINDING_LINE.exec(line);
    return match
      ? [
          {
            path: match[1].replace(/\\/g, "/"),
            line: Number(match[2]),
            control: match[3],
          },
        ]
      : [];
  });
  return { completed: lines.some(line => SUMMARY_LINE.test(line)), findings };
};

/**
 * Keeps the findings inside one app folder.
 * @param report A linter run's report.
 * @param folder The module-relative app folder, with a trailing slash.
 * @returns The findings whose path starts with the folder.
 */
export const findingsUnder = (
  report: BannedControlsReport,
  folder: string,
): BannedControlFinding[] => {
  return report.findings.filter(finding => finding.path.startsWith(folder));
};
