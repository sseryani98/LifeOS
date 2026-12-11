import I18n from "com/lifeos/shared/I18n";
import { TIER } from "com/lifeos/projecttracker/projectview/model/constants";
import type ManagedObject from "sap/ui/base/ManagedObject";

/**
 * Texts no annotation can name: the tier is a number with no code list, and the
 * completion warning sits in a custom dialog. Bind each as
 * `formatter.formatTierText.bind($control)`, or the i18n lookup fails.
 */
export default {
  /**
   * Maps a tier to the reason it names, reading an unknown tier as optional work.
   * @param tier The story's tier.
   * @returns The label.
   */
  formatTierText(this: ManagedObject, tier: number | null): string {
    return I18n.getText(
      this,
      TIER.TEXT_KEY[String(tier)] ?? "tierOptionalOnly",
    );
  },

  /**
   * States the completion warning, naming every story still holding open work.
   * @param stories The stories' qualified references.
   * @returns The warning.
   */
  formatIncompleteWorkText(this: ManagedObject, stories: string[] | undefined): string {
    // Flattened, so a list the read has not delivered yet names nothing.
    return I18n.getText(this, "incompleteWorkWarning", [
      [stories].flat().join(", "),
    ]);
  },

  /**
   * Colours the gate by its failed tests. A missing count is no failure, so a clean gate never shows red.
   * @param failed The gate run's failed-test count.
   * @returns The KPI status.
   */
  toGateStatus(failed: number | null): "Error" | "Success" {
    return Number(failed) > 0 ? "Error" : "Success";
  },
};
