import {
  BANNED_CONTROLS_SCRIPT,
  MACROS_BULLET,
  SHARED_LINTERS,
} from "../data/bannedControlsChain.js";
import {
  holdsApprovalsRegister,
  reachedSummary,
  readFindingLines,
  readMacrosBullet,
  readModuleScripts,
  runSharedLinter,
} from "../support/bannedControlsChain.js";

describe("the planner in the banned-controls gate", () => {
  /** The import page was the last hand-built page; one control left on it keeps the module out of the gate. */
  it("finds no banned control anywhere in the module, with no approvals register to wave one through", () => {
    const run = runSharedLinter(SHARED_LINTERS.BANNED_CONTROLS);

    expect(reachedSummary(run)).toBe(true);
    expect(readFindingLines(run)).toEqual([]);
    expect(run.status).toBe(0);
    expect(holdsApprovalsRegister()).toBe(false);
  });

  /** A linter no chain runs enforces nothing; the next hand-built control would ship green. */
  it("runs the shared linter from its own script, and the lint chain calls that script", () => {
    const scripts = readModuleScripts();

    expect(scripts[BANNED_CONTROLS_SCRIPT.NAME]).toContain(SHARED_LINTERS.BANNED_CONTROLS);
    expect(scripts[BANNED_CONTROLS_SCRIPT.NAME]).toMatch(/^tsx /);
    expect(scripts.lint).toContain(BANNED_CONTROLS_SCRIPT.CHAIN_STEP);
  });

  /** The standards are checked against each module's scripts, so naming the script is only safe once the planner has it. */
  it("names the script in the shared macros-only bullet, and the planner's doc-claims check still passes", () => {
    const bullet = readMacrosBullet();
    const run = runSharedLinter(SHARED_LINTERS.DOC_CLAIMS);

    expect(bullet).toContain(MACROS_BULLET.NAMES);
    expect(run.status).toBe(0);
  });
});
