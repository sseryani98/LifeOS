import { existsSync, readFileSync, statSync } from "fs";
import { join } from "path";

/** One banned control a scan found, its path as `path.relative` printed it. */
export interface BannedFinding {
  filePath: string;
  line: number;
  control: string;
  remedy: string;
}

/** What the register leaves of a scan: the findings still owed, and every line it adds. */
export interface ApprovalOutcome {
  findings: BannedFinding[];
  problemLines: string[];
  staleLines: string[];
  summaryLine: string | null;
}

interface Approval {
  file: string;
  controls: string[];
}

interface RegisterRead {
  entries: unknown[];
  problems: string[];
}

/** The register's path under the module, as every line names it. */
const REGISTER_LABEL = "design/BANNED_CONTROL_APPROVALS.json";
const REGISTER_PATH = join("design", "BANNED_CONTROL_APPROVALS.json");

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DECISION_ID = /^D-\d+$/;

const toForwardSlashes = (path: string): string => path.split("\\").join("/");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isFilledString = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "";

/**
 * Reads the register's entries. A module without the file reads as an empty
 * register, since most modules will never approve anything.
 */
function readRegister(rootDir: string): RegisterRead {
  const registerPath = join(rootDir, REGISTER_PATH);
  if (!existsSync(registerPath)) return { entries: [], problems: [] };
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(registerPath, "utf8"));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { entries: [], problems: [`${REGISTER_LABEL}  is not valid JSON (parse error: ${reason})`] };
  }
  if (!isRecord(parsed) || !Array.isArray(parsed.approvals)) {
    return {
      entries: [],
      problems: [`${REGISTER_LABEL}  top level must be an object holding an "approvals" array`],
    };
  }
  return { entries: parsed.approvals, problems: [] };
}

/** Names why a required field holds nothing usable, or null when it holds something. */
function describeAbsence(entry: Record<string, unknown>, field: string): string | null {
  const value = entry[field];
  if (value === undefined || value === null) return `${field} is missing`;
  if (Array.isArray(value)) return value.length === 0 ? `${field} is empty` : null;
  if (typeof value === "string" && value.trim() === "") return `${field} is empty`;
  return null;
}

/** True when the date exists on the calendar, so 2026-02-30 cannot pass for one. */
function isCalendarDate(value: string): boolean {
  const match = ISO_DATE.exec(value);
  if (!match) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Every field rule one entry breaks, one message each, so one fix round clears them all. */
function checkFields(entry: Record<string, unknown>, rootDir: string): string[] {
  const problems: string[] = [];
  const fileAbsence = describeAbsence(entry, "file");
  if (fileAbsence) problems.push(fileAbsence);
  else if (!isFilledString(entry.file)) problems.push("file is not a string");
  else if (!existsSync(join(rootDir, entry.file)) || !statSync(join(rootDir, entry.file)).isFile()) {
    problems.push("file does not exist");
  }

  const controlsAbsence = describeAbsence(entry, "controls");
  if (controlsAbsence) problems.push(controlsAbsence);
  else if (!Array.isArray(entry.controls) || !entry.controls.every(isFilledString)) {
    problems.push("controls must be a list of control names such as sap.m.Table");
  }

  const reasonAbsence = describeAbsence(entry, "reason");
  if (reasonAbsence) problems.push(reasonAbsence);
  else if (!isFilledString(entry.reason)) problems.push("reason is not a string");

  const dateAbsence = describeAbsence(entry, "approvedOn");
  if (dateAbsence) problems.push(dateAbsence);
  else if (typeof entry.approvedOn !== "string" || !isCalendarDate(entry.approvedOn)) {
    problems.push(`approvedOn "${String(entry.approvedOn)}" is not a YYYY-MM-DD date`);
  }

  const decisionAbsence = describeAbsence(entry, "decision");
  if (decisionAbsence) problems.push(decisionAbsence);
  else if (typeof entry.decision !== "string" || !DECISION_ID.test(entry.decision)) {
    problems.push(`decision "${String(entry.decision)}" is not a D-<digits> decision ID`);
  }
  return problems;
}

/**
 * Validates every entry and keeps the sound ones. An entry with a problem
 * approves nothing: a register the linter cannot trust must not wave a control through.
 */
function validateEntries(
  entries: unknown[],
  rootDir: string,
): { approvals: Approval[]; problems: string[] } {
  const approvals: Approval[] = [];
  const problems: string[] = [];
  const seenFiles = new Set<string>();
  entries.forEach((entry, index) => {
    if (!isRecord(entry)) {
      problems.push(`${REGISTER_LABEL}  entry ${index + 1}: is not an object`);
      return;
    }
    const file = isFilledString(entry.file) ? toForwardSlashes(entry.file) : null;
    const label = file ?? `entry ${index + 1}`;
    const entryProblems = checkFields(entry, rootDir);
    if (file && seenFiles.has(file)) entryProblems.push("file is already named by an earlier entry");
    if (file) seenFiles.add(file);
    problems.push(...entryProblems.map(problem => `${REGISTER_LABEL}  ${label}: ${problem}`));
    if (file && entryProblems.length === 0) {
      approvals.push({ file, controls: [...new Set(entry.controls as string[])] });
    }
  });
  return { approvals, problems };
}

const matches = (finding: BannedFinding, file: string, control: string): boolean =>
  toForwardSlashes(finding.filePath) === file && finding.control === control;

/**
 * Applies the module's approvals register to the findings left after the
 * carve-outs: validate it, drop what it approves, fail what it approves in
 * vain, and count what it passed so no approval goes unseen.
 * @param rootDir The module the linter roots at.
 * @param findings Every finding after the dialog and custom-column carve-outs.
 * @returns The findings still owed, plus the register's problem, stale and summary lines.
 */
export function applyApprovalsRegister(
  rootDir: string,
  findings: BannedFinding[],
): ApprovalOutcome {
  const register = readRegister(rootDir);
  const { approvals, problems } = validateEntries(register.entries, rootDir);
  const isApproved = (finding: BannedFinding): boolean =>
    approvals.some(approval =>
      approval.controls.some(control => matches(finding, approval.file, control)),
    );
  const remaining = findings.filter(finding => !isApproved(finding));
  const approvedCount = findings.length - remaining.length;

  const staleLines = approvals.flatMap(approval =>
    approval.controls
      .filter(control => !findings.some(finding => matches(finding, approval.file, control)))
      .map(
        control =>
          `${REGISTER_LABEL}  ${approval.file}: stale approval of ${control}, which the scan no longer finds there once the carve-outs apply; remove it`,
      ),
  );

  const entryCount = register.entries.length;
  const summaryLine =
    approvedCount > 0
      ? `${approvedCount} banned-control finding(s) passed by approval, from a register of ${entryCount} entr${entryCount === 1 ? "y" : "ies"} (${REGISTER_LABEL}).`
      : null;

  return {
    findings: remaining,
    problemLines: [...register.problems, ...problems],
    staleLines,
    summaryLine,
  };
}
