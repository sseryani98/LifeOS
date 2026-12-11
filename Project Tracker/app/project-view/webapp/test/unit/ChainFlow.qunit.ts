/// <reference types="qunit" />
import {
  CHAIN_CONTAINER,
  CHAIN_ROUTE,
  MILESTONE_PATH,
  READ_FAILURE,
  SPRINT_BUILD_TASK,
  STORY_ROW,
} from "../data/constants";
import { buildChainFlow } from "../support/chainFlowFakes";
import { flushPendingWork } from "../support/pageControllerFakes";

QUnit.module("ChainFlow", () => {
  QUnit.module("showDefaultStory", () => {
    /** A shared link must reopen on its story, with that story's build steps beside it. */
    QUnit.test("binds the route's story and its sprint-build Task", async assert => {
      const harness = buildChainFlow({ hash: CHAIN_ROUTE.OLDER_HASH });

      await harness.flow.showDefaultStory(harness.page);

      assert.deepEqual(harness.timeline, [
        `bind ${MILESTONE_PATH.OLDER}`,
        `bind ${SPRINT_BUILD_TASK.OLDER_PATH}`,
      ]);
      assert.deepEqual(harness.chain.getData(), {
        storyRef: STORY_ROW.OLDER.story,
        buildTaskId: SPRINT_BUILD_TASK.OLDER_ID,
        failed: false,
      });
    });

    /** Opening anywhere else disagrees with the next-action card. */
    QUnit.test("binds the next action's story when the route names none", async assert => {
      const harness = buildChainFlow({ hash: CHAIN_ROUTE.BARE_HASH });

      await harness.flow.showDefaultStory(harness.page);

      assert.strictEqual(harness.timeline[0], `bind ${MILESTONE_PATH.NEXT_ACTION}`);
    });

    /** Opening the page is no pick, so it must leave the reader's history alone. */
    QUnit.test("writes nothing into the route", async assert => {
      const harness = buildChainFlow({ hash: CHAIN_ROUTE.BARE_HASH });

      await harness.flow.showDefaultStory(harness.page);

      assert.deepEqual(harness.hashWrites, []);
    });

    /** A story with no build Task must not list another story's steps under it. */
    QUnit.test("detaches the build container for a story with no build Task", async assert => {
      const harness = buildChainFlow({ hash: CHAIN_ROUTE.BARE_HASH, nextActionStory: null });

      await harness.flow.showDefaultStory(harness.page);

      assert.deepEqual(harness.timeline, [
        `bind ${MILESTONE_PATH.NEWEST}`,
        `context null ${CHAIN_CONTAINER.BUILD_TASK}`,
        `unbind ${CHAIN_CONTAINER.BUILD_TASK}`,
      ]);
      assert.strictEqual(harness.chain.getProperty("/buildTaskId"), null);
    });

    /** A freshly planned workspace shows an empty chain, never the red could-not-read strip. */
    QUnit.test("empties the chain without a failure for a workspace with no story", async assert => {
      const harness = buildChainFlow({
        hash: CHAIN_ROUTE.BARE_HASH,
        nextActionStory: null,
        stories: [],
      });

      await harness.flow.showDefaultStory(harness.page);

      assert.deepEqual(harness.chain.getData(), {
        storyRef: null,
        buildTaskId: null,
        failed: false,
      });
      assert.deepEqual(harness.timeline, [
        `context null ${CHAIN_CONTAINER.STORY}`,
        `unbind ${CHAIN_CONTAINER.STORY}`,
        `context null ${CHAIN_CONTAINER.BUILD_TASK}`,
        `unbind ${CHAIN_CONTAINER.BUILD_TASK}`,
      ]);
    });

    /** A failed chain read is the chain's own strip; the caller binds the page regardless. */
    QUnit.test("raises the chain's failure strip and resolves when the stories read fails", async assert => {
      const harness = buildChainFlow({
        hash: CHAIN_ROUTE.BARE_HASH,
        storiesFailure: READ_FAILURE.MESSAGE,
      });

      await harness.flow.showDefaultStory(harness.page);

      assert.strictEqual(harness.chain.getProperty("/failed"), true);
      assert.strictEqual(harness.chain.getProperty("/storyRef"), null);
    });
  });

  QUnit.module("selectStory", () => {
    /** A pick not in the route makes a copied link reopen the wrong story. */
    QUnit.test("binds the picked story and writes it into the route", async assert => {
      const harness = buildChainFlow({ hash: CHAIN_ROUTE.BARE_HASH });

      await harness.flow.selectStory({ ...STORY_ROW.OLDER });

      assert.strictEqual(harness.timeline[0], `bind ${MILESTONE_PATH.OLDER}`);
      assert.deepEqual(harness.hashWrites, [
        { hash: CHAIN_ROUTE.OLDER_HASH, direction: CHAIN_ROUTE.HISTORY_DIRECTION },
      ]);
    });

    /** A half-bound chain would show one story's Milestone over another's steps. */
    QUnit.test("raises the chain's failure strip when the build-Task read fails", async assert => {
      const harness = buildChainFlow({
        hash: CHAIN_ROUTE.BARE_HASH,
        buildTaskFailure: READ_FAILURE.MESSAGE,
      });

      await harness.flow.selectStory({ ...STORY_ROW.OLDER });

      assert.strictEqual(harness.chain.getProperty("/failed"), true);
    });

    /** A pick made while the page's default load is still reading wins; else the chain shows another story than the route names. */
    QUnit.test("keeps a pick made while the default story is still loading", async assert => {
      const harness = buildChainFlow({
        hash: CHAIN_ROUTE.BARE_HASH,
        holdBuildTaskFor: STORY_ROW.NEXT_ACTION.ID,
      });
      const defaultLoad = harness.flow.showDefaultStory(harness.page);
      await flushPendingWork();

      await harness.flow.selectStory({ ...STORY_ROW.OLDER });
      harness.resolveHeld();
      await defaultLoad;

      assert.deepEqual(harness.chain.getData(), {
        storyRef: STORY_ROW.OLDER.story,
        buildTaskId: SPRINT_BUILD_TASK.OLDER_ID,
        failed: false,
      });
      assert.strictEqual(harness.timeline[harness.timeline.length - 1], `bind ${SPRINT_BUILD_TASK.OLDER_PATH}`);
    });

    /** A superseded load that fails afterwards is no failure of the chain shown; raising the strip would blank the user's pick. */
    QUnit.test("keeps a pick when the superseded default load fails afterwards", async assert => {
      const harness = buildChainFlow({
        hash: CHAIN_ROUTE.BARE_HASH,
        holdBuildTaskFor: STORY_ROW.NEXT_ACTION.ID,
      });
      const defaultLoad = harness.flow.showDefaultStory(harness.page);
      await flushPendingWork();

      await harness.flow.selectStory({ ...STORY_ROW.OLDER });
      harness.resolveHeld(READ_FAILURE.MESSAGE);
      await defaultLoad;

      assert.strictEqual(harness.chain.getProperty("/failed"), false);
      assert.strictEqual(harness.chain.getProperty("/storyRef"), STORY_ROW.OLDER.story);
    });
  });

  QUnit.module("selectStoryByReference", () => {
    /** A queue row can name a story planned after the page opened; a stale list would not find it. */
    QUnit.test("re-reads the stories and binds one added since the page opened", async assert => {
      const harness = buildChainFlow({ hash: CHAIN_ROUTE.BARE_HASH, stories: [] });
      harness.addStory({ ...STORY_ROW.OLDER });

      await harness.flow.selectStoryByReference(STORY_ROW.OLDER.story, harness.page);

      assert.strictEqual(harness.countStoryReads(), 1);
      assert.strictEqual(harness.timeline[0], `bind ${MILESTONE_PATH.OLDER}`);
      assert.deepEqual(harness.hashWrites, [
        { hash: CHAIN_ROUTE.OLDER_HASH, direction: CHAIN_ROUTE.HISTORY_DIRECTION },
      ]);
    });

    /** A reference the workspace does not hold must leave the shown chain and the route as they were. */
    QUnit.test("binds nothing and writes no route for a story this workspace does not hold", async assert => {
      const harness = buildChainFlow({ hash: CHAIN_ROUTE.BARE_HASH });

      await harness.flow.selectStoryByReference(STORY_ROW.UNKNOWN, harness.page);

      assert.deepEqual(harness.timeline, []);
      assert.deepEqual(harness.hashWrites, []);
      assert.deepEqual(harness.chain.getData(), {});
    });

    /** The header already landed, so a failed re-read must not blank the page. */
    QUnit.test("raises the chain's failure strip when the stories read fails", async assert => {
      const harness = buildChainFlow({
        hash: CHAIN_ROUTE.BARE_HASH,
        storiesFailure: READ_FAILURE.MESSAGE,
      });

      await harness.flow.selectStoryByReference(STORY_ROW.OLDER.story, harness.page);

      assert.strictEqual(harness.chain.getProperty("/failed"), true);
      assert.deepEqual(harness.hashWrites, []);
    });

    /** A queue-row press still re-reading the stories must not land over a later pick, in the chain or in the route. */
    QUnit.test("drops a reference lookup a later pick superseded", async assert => {
      const harness = buildChainFlow({ hash: CHAIN_ROUTE.BARE_HASH, holdStories: true });
      const lookup = harness.flow.selectStoryByReference(STORY_ROW.OLDER.story, harness.page);
      await flushPendingWork();

      await harness.flow.selectStory({ ...STORY_ROW.NEXT_ACTION });
      harness.resolveHeld();
      await lookup;

      assert.strictEqual(harness.chain.getProperty("/storyRef"), STORY_ROW.NEXT_ACTION.story);
      assert.notOk(harness.timeline.includes(`bind ${MILESTONE_PATH.OLDER}`), "the superseded story is never bound");
      assert.strictEqual(harness.hashWrites.length, 1, "only the later pick reaches the route");
    });
  });
});
