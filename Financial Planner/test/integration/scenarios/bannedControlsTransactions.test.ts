// Runs the shared banned-controls linter from the module root, the way the lint
// chain does, and asks it about the transactions app alone: the other apps'
// findings are cleared by their own stories.

import {
  BANNED_CONTROLS_FUT,
  BANNED_CONTROLS_RUN,
} from "./data/bannedControls.js";
import {
  findingsUnder,
  runBannedControlsLinter,
} from "./support/bannedControls.js";

describe("Banned controls in the transactions app", () => {
  /** My Share now renders by annotation; a hand-built ObjectNumber or Input left on the object page is the custom field the rework deletes, and blocks the module joining the banned-controls gate. */
  it(`${BANNED_CONTROLS_FUT.ID}: leaves no banned control under the transactions app`, () => {
    const report = runBannedControlsLinter();

    expect(report.completed).toBe(true);
    expect(findingsUnder(report, BANNED_CONTROLS_RUN.APP_FOLDER)).toEqual([]);
  });
});
