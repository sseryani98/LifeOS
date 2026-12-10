import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import {
  BANNED_CONTROLS_LINTER,
  CODING_STANDARDS_FILE,
  DOC_CLAIMS_LINTER,
} from "../data/bannedControls.js";
import {
  REGISTER_FILE_NAME,
  REGISTER_PATH,
} from "../data/bannedControlsRegister.js";

/** The module the linters root at when its npm scripts run them. */
export const MODULE_ROOT = join(__dirname, "..", "..", "..");

/** The repo root the shared documents sit under. */
const REPO_ROOT = join(MODULE_ROOT, "..");

/** The other module, whose own scripts the shared standards file is also checked against. */
export const FINANCIAL_PLANNER_ROOT = join(REPO_ROOT, "Financial Planner");

/** A finding as the linter prints it: path, line, control, then the remedy after an arrow. */
const FINDING_LINE = /^(.+?):(\d+)\s+(\S+)\s+→/;

/** The headline every run opens with, whose "file(s)" must not read as naming a register field. */
const SCAN_HEADLINE = /^Scanning /;

/**
 * Splits linter output into its lines.
 * @param output The linter's output.
 * @returns Its non-empty lines.
 */
const outputLines = (output: string): string[] => {
  return output.split(/\r?\n/).filter(line => line.trim() !== "");
};

/** The shared linters, run by path as the module's scripts run them. */
const LINTER_DIR = join(
  REPO_ROOT,
  "Standards (Technical + Linting)",
  "scripts",
);

/** What one linter run left behind. */
export interface LinterRun {
  status: number | null;
  output: string;
  stderr: string;
}

/**
 * Runs one shared linter the way the module's npm script does: through tsx,
 * with the working directory the tree it scans.
 * @param linter The linter's file name.
 * @param cwd The folder the linter roots at.
 * @returns The exit status, its report on stdout, and stderr kept apart so a
 * crash's stack trace never reads as a reported problem.
 */
export const runSharedLinter = (
  linter: string,
  cwd = MODULE_ROOT,
): LinterRun => {
  const run = spawnSync(
    process.execPath,
    [require.resolve("tsx/cli"), join(LINTER_DIR, linter)],
    { cwd, encoding: "utf8" },
  );
  return { status: run.status, output: run.stdout, stderr: run.stderr };
};

/**
 * Reads the module's npm scripts.
 * @returns Script body by name.
 */
export const readModuleScripts = (): Record<string, string> => {
  const manifest = JSON.parse(
    readFileSync(join(MODULE_ROOT, "package.json"), "utf8"),
  ) as { scripts?: Record<string, string> };
  return manifest.scripts ?? {};
};

/** One file a throwaway tree holds. */
export interface TreeFile {
  RELATIVE_PATH: readonly string[];
  TEXT: string;
}

/** One finding the linter printed, its path normalised to forward slashes. */
export interface Finding {
  file: string;
  control: string;
}

/**
 * Writes a throwaway tree holding the given files, for the linter to root at.
 * @param files Each file's path under the tree and its content.
 * @returns The tree's root folder.
 */
export const writeTree = (files: readonly TreeFile[]): string => {
  const root = mkdtempSync(join(tmpdir(), "banned-controls-"));
  for (const file of files) {
    const filePath = join(root, ...file.RELATIVE_PATH);
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, file.TEXT);
  }
  return root;
};

/**
 * Builds the register file a tree holds; a string is written as-is, so a
 * fixture can hold text that is not JSON.
 * @param register The register's content.
 * @returns The file, at the path the linter reads it from.
 */
export const registerFile = (register: unknown): TreeFile => {
  const text =
    typeof register === "string"
      ? register
      : `${JSON.stringify(register, null, 2)}\n`;
  return { RELATIVE_PATH: REGISTER_PATH, TEXT: text };
};

/**
 * Writes a tree, runs the banned-controls linter rooted at it, and removes it.
 * @param files The files the tree holds.
 * @returns The exit status and everything the linter printed.
 */
export const lintTree = (files: readonly TreeFile[]): LinterRun => {
  const tree = writeTree(files);
  try {
    return runSharedLinter(BANNED_CONTROLS_LINTER, tree);
  } finally {
    removeTree(tree);
  }
};

/**
 * Reads every finding line the linter printed.
 * @param output The linter's output.
 * @returns One finding per line, in print order.
 */
export const readFindings = (output: string): Finding[] => {
  return outputLines(output).flatMap(line => {
    const match = FINDING_LINE.exec(line);
    return match
      ? [{ file: match[1].split("\\").join("/"), control: match[3] }]
      : [];
  });
};

/**
 * Reads the line each reported control was printed against.
 * @param output The linter's output.
 * @returns Line number by qualified control name.
 */
export const readFindingLines = (output: string): Record<string, number> => {
  return Object.fromEntries(
    outputLines(output).flatMap(line => {
      const match = FINDING_LINE.exec(line);
      return match ? [[match[3], Number(match[2])] as const] : [];
    }),
  );
};

/**
 * Reads the controls the linter reported, sorted so a spec can compare sets.
 * @param output The linter's output.
 * @returns The qualified control names, one per finding.
 */
export const readReportedControls = (output: string): string[] => {
  return readFindings(output)
    .map(finding => finding.control)
    .sort();
};

/**
 * Reads the summary lines: those that speak of approvals and carry a count.
 * Finding lines are never summary lines.
 * @param output The linter's output.
 * @returns Every such line.
 */
export const readSummaryLines = (output: string): string[] => {
  return outputLines(output).filter(
    line => !FINDING_LINE.test(line) && /approv/i.test(line) && /\d/.test(line),
  );
};

/**
 * Tells whether a line holds a number as a token of its own.
 * @param line The line.
 * @param count The number.
 * @returns Whether the line names it.
 */
export const namesCount = (line: string, count: number): boolean => {
  return new RegExp(`(^|\\D)${count}(\\D|$)`).test(line);
};

/**
 * Reads the lines that call an approval stale.
 * @param output The linter's output.
 * @returns Every line naming staleness.
 */
export const readStaleLines = (output: string): string[] => {
  return outputLines(output).filter(line => /stale/i.test(line));
};

/**
 * Tells whether some line calls the entry for a file stale.
 * @param output The linter's output.
 * @param file The entry's file, as the register names it.
 * @returns Whether such a line was printed.
 */
export const reportsStale = (output: string, file: string): boolean => {
  return readStaleLines(output).some(line =>
    line.split("\\").join("/").includes(file),
  );
};

/**
 * Reads the lines that report a register problem, with the register's own file
 * name taken out so naming the file never reads as naming a problem.
 * @param output The linter's output.
 * @returns Every such line, file name removed.
 */
export const readProblemLines = (output: string): string[] => {
  return outputLines(output)
    .filter(
      line =>
        !FINDING_LINE.test(line) &&
        !/stale/i.test(line) &&
        !SCAN_HEADLINE.test(line) &&
        !/passed by approval/.test(line),
    )
    .map(line => line.split(REGISTER_FILE_NAME).join(""));
};

/**
 * Tells whether some problem line names one of the given words and, when
 * given, the entry's file.
 * @param output The linter's output.
 * @param names Words any one of which names the problem.
 * @param file The entry's file the same line must carry, if any.
 * @returns Whether such a line was printed.
 */
export const reportsProblem = (
  output: string,
  names: readonly string[],
  file?: string,
): boolean => {
  return readProblemLines(output).some(
    line =>
      names.some(name => line.toLowerCase().includes(name.toLowerCase())) &&
      (file === undefined || line.split("\\").join("/").includes(file)),
  );
};

/**
 * Runs the doc-claims linter rooted at a module and keeps the phantom claims it
 * reports against the shared standards file.
 * @param moduleRoot The module the linter roots at.
 * @returns The lines naming the shared standards file.
 */
export const readStandardsPhantomClaims = (moduleRoot: string): string[] => {
  const run = runSharedLinter(DOC_CLAIMS_LINTER, moduleRoot);
  return outputLines(run.output).filter(line =>
    line.includes(CODING_STANDARDS_FILE),
  );
};

/**
 * Tells whether a module holds an approvals register.
 * @param moduleRoot The module's folder.
 * @returns Whether the register file exists.
 */
export const holdsApprovalsRegister = (moduleRoot: string): boolean => {
  return existsSync(join(moduleRoot, ...REGISTER_PATH));
};

/**
 * Removes a throwaway tree.
 * @param root The tree's root folder.
 */
export const removeTree = (root: string): void => {
  rmSync(root, { recursive: true, force: true });
};

/**
 * Reads the remedy the linter printed for one control.
 * @param output The linter's output.
 * @param control The control's qualified name.
 * @returns The text after the arrow on that control's line.
 */
export const remedyFor = (output: string, control: string): string => {
  const line = output
    .split(/\r?\n/)
    .find(text => text.includes(`  ${control}  `));
  if (!line) throw new Error(`The linter reported no ${control}:\n${output}`);
  return line.slice(line.indexOf("→") + 1).trim();
};

/**
 * Tells whether the banned-controls script runs the shared linter, not a
 * module-local copy.
 * @param script The script body.
 * @returns Whether it runs the shared banned-controls linter.
 */
export const runsBannedControlsLinter = (
  script: string | undefined,
): boolean => {
  return typeof script === "string" && script.includes(BANNED_CONTROLS_LINTER);
};
