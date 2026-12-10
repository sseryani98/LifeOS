/// <reference types="qunit" />
import ChainStorySelector from "com/lifeos/projecttracker/projectview/model/ChainStorySelector";

import { STORY_ROW } from "../data/constants";
import { buildStoryRows } from "../support/odataStoreFakes";

/**
 * Builds the selector over one workspace's stories in the server's order.
 * @param nextActionStory the story the page row's next action names, or null
 * @returns the selector
 */
const buildSelector = (
  nextActionStory: string | null = STORY_ROW.NEXT_ACTION.story,
): ChainStorySelector =>
  new ChainStorySelector({ nextActionStory, stories: buildStoryRows() });

QUnit.module("ChainStorySelector", () => {
  QUnit.module("resolveStory", () => {
    /** Opening anywhere else disagrees with the next-action card. */
    QUnit.test("defaults to the next action's story", assert => {
      assert.strictEqual(buildSelector().resolveStory(), STORY_ROW.NEXT_ACTION.story);
    });

    /** No incomplete Task means no next action; the newest story is the last in the server's sprint-then-story order. */
    QUnit.test("falls back to the newest story when there is no next action", assert => {
      assert.strictEqual(buildSelector(null).resolveStory(), STORY_ROW.NEWEST.story);
    });

    /** The reader's pick beats the default, chainless stories included. */
    QUnit.test("selects the requested story over the default", assert => {
      assert.strictEqual(
        buildSelector().resolveStory(STORY_ROW.CHAINLESS.story),
        STORY_ROW.CHAINLESS.story,
      );
    });

    /** A stale or foreign bookmark falls back to the default, not a blank chain. */
    QUnit.test("falls back to the default for a story this workspace does not hold", assert => {
      const selector = buildSelector();

      assert.strictEqual(selector.resolveStory(STORY_ROW.UNKNOWN), STORY_ROW.NEXT_ACTION.story);
      assert.strictEqual(
        selector.resolveStory(STORY_ROW.OTHER_WORKSPACE),
        STORY_ROW.NEXT_ACTION.story,
      );
    });

    /** A workspace with no story selects nothing rather than inventing one. */
    QUnit.test("resolves no story for a workspace with none", assert => {
      const selector = new ChainStorySelector({ nextActionStory: null, stories: [] });

      assert.strictEqual(selector.resolveStory(), null);
    });
  });

  QUnit.module("findStory", () => {
    /** The chain binds by the Milestone key, so the reference must lead to its row. */
    QUnit.test("finds a story's row by its qualified reference", assert => {
      assert.deepEqual(
        buildSelector().findStory(STORY_ROW.OLDER.story),
        { ...STORY_ROW.OLDER },
      );
    });

    /** A reference the workspace does not hold must bind no Milestone. */
    QUnit.test("finds nothing for a story this workspace does not hold", assert => {
      assert.strictEqual(buildSelector().findStory(STORY_ROW.UNKNOWN), undefined);
    });
  });
});
