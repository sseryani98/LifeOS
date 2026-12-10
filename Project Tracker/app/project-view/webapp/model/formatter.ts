import I18n from "com/lifeos/shared/I18n";
import { TIER } from "com/lifeos/projecttracker/projectview/model/constants";
import type ManagedObject from "sap/ui/base/ManagedObject";

/**
 * The tier is a number on the row with no code list to carry its text, so no
 * annotation can name it. Bind as `formatter.formatTierText.bind($control)`,
 * or the i18n lookup fails.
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
};
