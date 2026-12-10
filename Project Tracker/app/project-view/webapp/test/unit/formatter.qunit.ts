/// <reference types="qunit" />
import { DISPLAY_CODE } from "../data/constants";
import { buildFormatterHost } from "../support/projectViewFakes";

QUnit.module("formatter", () => {
  QUnit.module("tier", () => {
    /** The tier is the reason this stage is next; a wrong label sends the reader to fresh work over started work. */
    QUnit.test("names the reason each tier gives", assert => {
      const host = buildFormatterHost();

      assert.strictEqual(
        host.formatTierText(DISPLAY_CODE.TIER_RESUMING),
        "tierResuming",
      );
      assert.strictEqual(
        host.formatTierText(DISPLAY_CODE.TIER_FRESH),
        "tierFresh",
      );
      assert.strictEqual(
        host.formatTierText(DISPLAY_CODE.TIER_OPTIONAL_ONLY),
        "tierOptionalOnly",
      );
    });

    /** No next action carries no tier, and a tier added server-side has no text yet; either must still read as a sentence, never as a blank status. */
    QUnit.test("reads a missing or unknown tier as optional work only", assert => {
      const host = buildFormatterHost();

      assert.strictEqual(host.formatTierText(null), "tierOptionalOnly");
      assert.strictEqual(
        host.formatTierText(DISPLAY_CODE.TIER_UNKNOWN),
        "tierOptionalOnly",
      );
    });
  });
});
