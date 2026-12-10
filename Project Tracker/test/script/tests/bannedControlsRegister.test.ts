import {
  ABSENT_CONTROL_REGISTER,
  CLEAN_VIEW,
  CONTROL,
  CUSTOM_COLUMN_SWITCH_REGISTER,
  CUSTOM_COLUMN_SWITCH_VIEW,
  DIALOG_INPUT_FRAGMENT,
  DIALOG_INPUT_REGISTER,
  EMPTY_REGISTER,
  LIST_OTHER_VIEW,
  MALFORMED_REGISTERS,
  OTHER_VIEW_FILE,
  OUTSIDE_APP_FILE,
  OUTSIDE_APP_REGISTER,
  OUTSIDE_APP_TABLE_VIEW,
  PROBE_FRAGMENT_FILE,
  PROBE_VIEW_FILE,
  TABLE_AND_STATUS_VIEW,
  TABLE_OTHER_VIEW,
  TABLE_REGISTER,
  TABLE_VIEW,
  TWO_ENTRY_REGISTER,
  TWO_PROBLEM_NAMES,
  TWO_PROBLEM_REGISTER,
  TWO_TABLES_AND_STATUS_VIEW,
} from "../data/bannedControlsRegister.js";
import {
  lintTree,
  namesCount,
  readFindings,
  readReportedControls,
  readSummaryLines,
  registerFile,
  reportsProblem,
  reportsStale,
} from "../support/bannedControlsHarness.js";

describe("an approved banned control", () => {
  /** An approval Sandro granted must let the control ship, and say so, or the register is decoration and approvals go unseen. */
  it("passes and is announced as one approved finding from one entry", () => {
    const run = lintTree([TABLE_VIEW, registerFile(TABLE_REGISTER)]);
    const summary = readSummaryLines(run.output);

    expect(run.status).toBe(0);
    expect(readFindings(run.output)).toEqual([]);
    expect(summary).toHaveLength(1);
    expect(namesCount(summary[0], 1)).toBe(true);
  });

  /** An approval stretched to unlisted controls would let one ruling wave through anything else in the file. */
  it("covers only the controls its entry names", () => {
    const run = lintTree([TABLE_AND_STATUS_VIEW, registerFile(TABLE_REGISTER)]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([CONTROL.STATUS]);
  });

  /** An approval granted for one file must not quietly cover the same control in another. */
  it("covers only the file its entry names", () => {
    const run = lintTree([TABLE_VIEW, TABLE_OTHER_VIEW, registerFile(TABLE_REGISTER)]);

    expect(run.status).not.toBe(0);
    expect(readFindings(run.output)).toEqual([{ file: OTHER_VIEW_FILE, control: CONTROL.TABLE }]);
  });

  /** One ruling per control per file is the register's unit; an occurrence it missed would fail the build on a granted approval. */
  it("covers every occurrence and counts each approved finding against every entry", () => {
    const run = lintTree([
      TWO_TABLES_AND_STATUS_VIEW,
      LIST_OTHER_VIEW,
      registerFile(TWO_ENTRY_REGISTER),
    ]);
    const summary = readSummaryLines(run.output);

    expect(run.status).toBe(0);
    expect(readFindings(run.output)).toEqual([]);
    expect(summary).toHaveLength(1);
    expect(namesCount(summary[0], 4)).toBe(true);
    expect(namesCount(summary[0], 2)).toBe(true);
  });

  /** A failing run is when approvals get read; hiding the count there would let an approval ride along unseen. */
  it("still announces the approved finding when another finding fails the run", () => {
    const run = lintTree([TABLE_AND_STATUS_VIEW, registerFile(TABLE_REGISTER)]);
    const summary = readSummaryLines(run.output);

    expect(summary).toHaveLength(1);
    expect(namesCount(summary[0], 1)).toBe(true);
  });
});

describe("a module without approvals", () => {
  /** Most modules will never hold a register; demanding one would fail every lint chain for a file nobody needs. */
  it("passes a clean tree with no register and prints no summary", () => {
    const run = lintTree([CLEAN_VIEW]);

    expect(run.status).toBe(0);
    expect(readSummaryLines(run.output)).toEqual([]);
  });

  /** An emptied register is the state after the last approval is withdrawn; refusing it would block that cleanup. */
  it("reads an empty approvals array the same as no register", () => {
    const run = lintTree([CLEAN_VIEW, registerFile(EMPTY_REGISTER)]);

    expect(run.status).toBe(0);
    expect(readSummaryLines(run.output)).toEqual([]);
  });
});

describe("a malformed register", () => {
  /** A register the linter cannot trust must stop the build, or a typo silently approves or un-approves a control. */
  it.each(MALFORMED_REGISTERS)("fails a register holding $CASE and names the problem", malformed => {
    const run = lintTree([TABLE_VIEW, registerFile(malformed.REGISTER)]);

    expect(run.status).not.toBe(0);
    expect(run.stderr).toBe("");
    expect(reportsProblem(run.output, malformed.NAMES, malformed.FILE)).toBe(true);
  });

  /** Reporting only the first problem turns one fix into a round-trip per defect. */
  it("prints one line for each problem an entry has", () => {
    const run = lintTree([TABLE_VIEW, registerFile(TWO_PROBLEM_REGISTER)]);

    expect(run.status).not.toBe(0);
    for (const name of TWO_PROBLEM_NAMES) {
      expect(reportsProblem(run.output, [name], PROBE_VIEW_FILE)).toBe(true);
    }
  });
});

describe("a stale approval", () => {
  /** An approval outliving its control would silently cover the next one added to that file. */
  it("fails an entry listing a control its file does not hold", () => {
    const run = lintTree([TABLE_VIEW, registerFile(ABSENT_CONTROL_REGISTER)]);

    expect(run.status).not.toBe(0);
    expect(reportsStale(run.output, PROBE_VIEW_FILE)).toBe(true);
  });

  /** A dialog already may hand-build an input, so approving one records a ruling nobody needed. */
  it("fails an entry approving an input a dialog already may hold", () => {
    const run = lintTree([DIALOG_INPUT_FRAGMENT, registerFile(DIALOG_INPUT_REGISTER)]);

    expect(run.status).not.toBe(0);
    expect(reportsStale(run.output, PROBE_FRAGMENT_FILE)).toBe(true);
  });

  /** A custom column already may hand-build a switch, so approving one records a ruling nobody needed. */
  it("fails an entry approving a switch a custom column already may hold", () => {
    const run = lintTree([CUSTOM_COLUMN_SWITCH_VIEW, registerFile(CUSTOM_COLUMN_SWITCH_REGISTER)]);

    expect(run.status).not.toBe(0);
    expect(reportsStale(run.output, PROBE_VIEW_FILE)).toBe(true);
  });

  /** The linter never scans outside app/, so an entry there can match nothing and only looks like an approval. */
  it("fails an entry naming a file outside app/", () => {
    const run = lintTree([CLEAN_VIEW, OUTSIDE_APP_TABLE_VIEW, registerFile(OUTSIDE_APP_REGISTER)]);

    expect(run.status).not.toBe(0);
    expect(reportsStale(run.output, OUTSIDE_APP_FILE)).toBe(true);
  });
});
