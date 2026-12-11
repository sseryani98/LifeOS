/// <reference types="qunit" />
import formatter from "com/lifeos/projecttracker/projectview/model/formatter";

import { DISPLAY_CODE, GATE_FAILURES } from "../data/constants";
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

  QUnit.module("gate", () => {
    /** Reading zero failures as a failure would paint every clean gate red. */
    QUnit.test("colours a gate with no failed test Success", assert => {
      assert.strictEqual(formatter.toGateStatus(GATE_FAILURES.NONE), "Success");
    });

    /** A single failed test is a broken gate; showing it green hides the break. */
    QUnit.test("colours a gate with a failed test Error", assert => {
      assert.strictEqual(formatter.toGateStatus(GATE_FAILURES.ONE), "Error");
    });

    /** A count the read has not delivered yet is no failure, so it must not flash red. */
    QUnit.test("colours a gate whose count is missing Success", assert => {
      assert.strictEqual(formatter.toGateStatus(null), "Success");
    });
  });
});
