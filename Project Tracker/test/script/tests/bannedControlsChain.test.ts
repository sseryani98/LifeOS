import {
  BANNED_CONTROLS_CHAIN_STEP,
  BANNED_CONTROLS_LINTER,
  BANNED_CONTROLS_SCRIPT,
  COMMENTED_DIALOG_CONTROLS,
  COMMENTED_DIALOG_VIEW,
  CUSTOM_COLUMN_DISPLAY_CONTROL,
  CUSTOM_COLUMN_THEN_PAGE_CONTROLS,
  CUSTOM_COLUMN_THEN_PAGE_VIEW,
  CUSTOM_COLUMN_VIEW,
  DIALOG_EXAMPLE_CONTROLS,
  DIALOG_FRAGMENT,
  DIALOG_SOURCE,
  DIALOG_SOURCE_CONTROL,
  DIALOG_THEN_PAGE_CONTROLS,
  DIALOG_THEN_PAGE_VIEW,
  EVERY_BANNED_CONTROL,
  LOOSE_INPUT_CONTROLS,
  LOOSE_INPUT_VIEW,
  MULTILINE_PAGE_VIEW,
  MULTILINE_PAGE_VIEW_LINES,
  OBJECT_STATUS_CONTROL,
  PAGE_VIEW,
  PAGE_VIEW_LINES,
  PREFIXED_DIALOG_FRAGMENT,
  PREFIXED_PANEL_FRAGMENT,
  RETIRED_STATUS_REMEDY,
  SAP_M_COLUMN_CONTROLS,
  SAP_M_COLUMN_VIEW,
  TEST_TREE_SOURCE,
  VALUE_IMPORT_CONTROL,
  VALUE_IMPORT_SOURCE,
} from "../data/bannedControls.js";
import {
  FINANCIAL_PLANNER_ROOT,
  MODULE_ROOT,
  holdsApprovalsRegister,
  lintTree,
  readFindingLines,
  readFindings,
  readModuleScripts,
  readReportedControls,
  readStandardsPhantomClaims,
  readSummaryLines,
  remedyFor,
  runSharedLinter,
  runsBannedControlsLinter,
} from "../support/bannedControlsHarness.js";

describe("the banned-controls linter in the module's lint chain", () => {
  /** A linter nobody's chain runs enforces nothing; the next hand-built control would ship green. */
  it("is a module script that runs the shared linter, and the lint chain runs it", () => {
    const scripts = readModuleScripts();

    expect(runsBannedControlsLinter(scripts[BANNED_CONTROLS_SCRIPT])).toBe(true);
    expect(scripts.lint).toContain(BANNED_CONTROLS_CHAIN_STEP);
  });

  /** The old remedy names a control that 404s at the pinned runtime, so following it breaks the page. */
  it("points an ObjectStatus at a criticality DataField or DataPoint, not the status building block", () => {
    const run = lintTree([PAGE_VIEW]);

    const remedy = remedyFor(run.output, OBJECT_STATUS_CONTROL);

    expect(remedy).not.toContain(RETIRED_STATUS_REMEDY);
    expect(remedy).toContain("Criticality");
    expect(remedy).toContain("DataField");
    expect(remedy).toContain("DataPoint");
  });

  /** Project Tracker's page passed before the carve-outs; a carve-out that broke the scan would red-line its lint chain. */
  it("still finds nothing in this module and holds no approvals register here", () => {
    const run = runSharedLinter(BANNED_CONTROLS_LINTER, MODULE_ROOT);

    expect(run.status).toBe(0);
    expect(readFindings(run.output)).toEqual([]);
    expect(readSummaryLines(run.output)).toEqual([]);
    expect(holdsApprovalsRegister(MODULE_ROOT)).toBe(false);
  });

  /** The standards bullet is checked against each module's own scripts; naming a script one module lacks fails that module's lint. */
  it("leaves no phantom enforcement claim in the shared standards for either module", () => {
    const trackerClaims = readStandardsPhantomClaims(MODULE_ROOT);
    const plannerClaims = readStandardsPhantomClaims(FINANCIAL_PLANNER_ROOT);

    expect(trackerClaims).toEqual([]);
    expect(plannerClaims).toEqual([]);
  });
});

describe("the dialog carve-out", () => {
  /** Sandro exempted custom dialogs from the ban; reporting what a dialog holds would red-line the dialogs he approved. */
  it("reports nothing a dialog holds: an input, a form, a table and a status", () => {
    const run = lintTree([DIALOG_FRAGMENT]);

    expect(run.status).toBe(0);
    expect(readFindings(run.output)).toEqual([]);
  });

  /** A carve-out that leaked outside the dialog would let a page hand-build what its annotations should render. */
  it("reports the same four controls once each when they sit on a page", () => {
    const run = lintTree([PAGE_VIEW]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([...DIALOG_EXAMPLE_CONTROLS]);
    expect(readFindingLines(run.output)).toEqual(PAGE_VIEW_LINES);
  });

  /** A finding's line is where a developer goes to fix it; counting tags instead of newlines sends them to the wrong line. */
  it("prints the true line of a control after a blank line and a tag spanning several lines", () => {
    const run = lintTree([MULTILINE_PAGE_VIEW]);

    expect(run.status).not.toBe(0);
    expect(readFindingLines(run.output)).toEqual(MULTILINE_PAGE_VIEW_LINES);
  });

  /** The carve-out ends where its dialog does; holding it open past the close tag would wave through the rest of the page. */
  it("reports what follows a closed dialog, and treats a self-closing dialog as wrapping nothing", () => {
    const run = lintTree([DIALOG_THEN_PAGE_VIEW]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([...DIALOG_THEN_PAGE_CONTROLS]);
  });

  /** A dialog is recognised by the namespace its prefix binds, so a prefixed dialog must exempt every banned control. */
  it("exempts every banned control inside a dialog bound through a prefix", () => {
    const panelRun = lintTree([PREFIXED_PANEL_FRAGMENT]);
    const dialogRun = lintTree([PREFIXED_DIALOG_FRAGMENT]);

    expect(readReportedControls(panelRun.output)).toEqual([...EVERY_BANNED_CONTROL]);
    expect(dialogRun.status).toBe(0);
    expect(readFindings(dialogRun.output)).toEqual([]);
  });

  /** A commented-out dialog tag that opened the carve-out would never close, waving through every page control below it. */
  it("neither opens a carve-out for a commented-out dialog nor reports a commented-out control", () => {
    const run = lintTree([COMMENTED_DIALOG_VIEW]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([...COMMENTED_DIALOG_CONTROLS]);
  });
});

describe("the custom-column carve-out", () => {
  /** A custom-column input keeps one-click row editing Sandro ruled to keep; a display control beside it loses nothing as an annotation. */
  it("passes the five inputs in a macros table's custom column and reports only the status beside them", () => {
    const run = lintTree([CUSTOM_COLUMN_VIEW]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([CUSTOM_COLUMN_DISPLAY_CONTROL]);
  });

  /** The carve-out ends with the column; an input after it sits on the page, where macros:Field renders it. */
  it("reports an input placed after the custom column has closed", () => {
    const run = lintTree([CUSTOM_COLUMN_THEN_PAGE_VIEW]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([...CUSTOM_COLUMN_THEN_PAGE_CONTROLS]);
  });

  /** Outside the custom column the inputs have macros:Field, so letting them through would reopen hand-built pages. */
  it("reports the inputs on a page and in a hand-built table row, and the table itself", () => {
    const run = lintTree([LOOSE_INPUT_VIEW]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([...LOOSE_INPUT_CONTROLS]);
  });

  /** Only the macros table's column is the carve-out; a hand-built table's own column must not smuggle inputs past the ban. */
  it("reports an input inside a column of another namespace", () => {
    const run = lintTree([SAP_M_COLUMN_VIEW]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([...SAP_M_COLUMN_CONTROLS]);
  });
});

describe("TypeScript imports", () => {
  /** Code can build a page control the XML never shows, so a value import stays banned whatever the carve-outs allow. */
  it("reports a value import of a banned control module", () => {
    const run = lintTree([VALUE_IMPORT_SOURCE]);

    expect(run.status).not.toBe(0);
    expect(readReportedControls(run.output)).toEqual([VALUE_IMPORT_CONTROL]);
  });

  /** The dialog carve-out reads XML nesting; code that merely imports a Dialog proves nothing about where its input lands. */
  it("keeps the carve-outs out of TypeScript while type-only imports and test trees stay exempt", () => {
    const run = lintTree([DIALOG_SOURCE, TEST_TREE_SOURCE]);

    expect(readReportedControls(run.output)).toEqual([DIALOG_SOURCE_CONTROL]);
  });
});
