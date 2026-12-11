import { DIALOG_FRAGMENT_CONTROLS } from "../data/dialogFragmentControls.js";
import {
  lintTree,
  readFindings,
  readReportedControls,
} from "../support/bannedControlsHarness.js";
import {
  readModuleFragment,
  unwrapDialog,
} from "../support/dialogFragmentProbe.js";

describe("the custom dialogs under the banned-controls linter", () => {
  /** A clean lint only proves the carve-out if the dialog really holds its inputs; a hollow fragment would pass vacuously. */
  it.each(DIALOG_FRAGMENT_CONTROLS)(
    "passes the $label dialog as a dialog, and flags its controls on a page",
    ({ fragment, controls }) => {
      const text = readModuleFragment(fragment);
      const asDialog = lintTree([
        { RELATIVE_PATH: fragment, TEXT: text ?? "" },
      ]);
      const onPage = lintTree([
        { RELATIVE_PATH: fragment, TEXT: unwrapDialog(text ?? "") },
      ]);

      expect(text).not.toBeNull();
      expect(readFindings(asDialog.output)).toEqual([]);
      expect([...new Set(readReportedControls(onPage.output))].sort()).toEqual(
        expect.arrayContaining([...controls]),
      );
    },
  );
});
