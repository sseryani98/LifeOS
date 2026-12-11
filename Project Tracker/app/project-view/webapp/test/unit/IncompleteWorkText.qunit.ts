/// <reference types="qunit" />
import { INCOMPLETE_WORK } from "../data/constants";
import { buildWarningStrip } from "../support/completionFakes";

QUnit.module("formatter", () => {
  QUnit.module("incomplete work", () => {
    /** Completion warns before the write; a story left out of the strip is open work the user confirms over unseen. */
    QUnit.test("names every story still holding open work", assert => {
      const text = buildWarningStrip().formatIncompleteWorkText([...INCOMPLETE_WORK.STORIES]);

      assert.strictEqual(text.indexOf(`${INCOMPLETE_WORK.TEXT_KEY}:`), 0);
      assert.deepEqual(
        INCOMPLETE_WORK.STORIES.filter(story => !text.includes(story)),
        [],
        "every open story is named",
      );
    });

    /** The strip binds before the page row's list arrives; a throw breaks the dialog, and a stringified list names a story "undefined". */
    QUnit.test("names no story for a list the read has not delivered yet", assert => {
      const text = buildWarningStrip().formatIncompleteWorkText(undefined);

      assert.strictEqual(text, `${INCOMPLETE_WORK.TEXT_KEY}:`);
    });
  });
});
