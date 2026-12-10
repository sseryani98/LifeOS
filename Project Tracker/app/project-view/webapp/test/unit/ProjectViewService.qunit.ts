/// <reference types="qunit" />
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";

import {
  INITIATIVE_REREAD,
  PAGE_READ_NAVIGATION,
  PAGE_ROW,
  READ_FAILURE,
  READ_WINDOW,
  SERVICE_PATH,
  SPRINT_BUILD_TASK,
  STORY_ORDER,
  STORY_ROW,
  WORKSPACE_ROW_PATH,
} from "../data/constants";
import {
  buildEmptyStore,
  buildPageRow,
  buildReReadPageRow,
  buildServiceStore,
  buildStoryRows,
} from "../support/odataStoreFakes";

QUnit.module("ProjectViewService", () => {
  QUnit.module("readWorkspace", () => {
    /** The whole page binds to this one row; any other row would render the wrong workspace. */
    QUnit.test("returns the first workspace row the store holds", async assert => {
      const store = buildServiceStore();

      const context = await new ProjectViewService(store.model).readWorkspace();

      assert.strictEqual(context?.getPath(), WORKSPACE_ROW_PATH.FIRST);
    });

    /** An empty store must leave the page unbound, not hand the controller a context that is not there. */
    QUnit.test("returns undefined when the store holds no workspace", async assert => {
      const store = buildEmptyStore();

      const context = await new ProjectViewService(store.model).readWorkspace();

      assert.strictEqual(context, undefined);
    });

    /** The controller raises the page's one failure strip from this rejection; swallowing it here would hide a dead backend. */
    QUnit.test("rejects when the store read fails", async assert => {
      const store = buildServiceStore();
      store.rejectNextRead(READ_FAILURE.MESSAGE);

      const outcome = await new ProjectViewService(store.model)
        .readWorkspace()
        .then(
          () => "resolved",
          (error: Error) => error.message,
        );

      assert.strictEqual(outcome, READ_FAILURE.MESSAGE);
    });

    /** Header and next action come from one read of one row; a second read, a next_action call included, is a second round trip for the same facts. */
    QUnit.test("makes one read of one project-view row", async assert => {
      const store = buildServiceStore();

      await new ProjectViewService(store.model).readWorkspace();

      assert.deepEqual(
        store.reads.map(read => [read.kind, read.path, read.start, read.length]),
        [["list", SERVICE_PATH.PROJECT_VIEW, READ_WINDOW.START, READ_WINDOW.LENGTH]],
      );
    });

    /** Every table reads its own navigation; expanded here too, each row is read twice and the page read grows with every register. */
    QUnit.test("expands no chain or register navigation", async assert => {
      const store = buildServiceStore();

      await new ProjectViewService(store.model).readWorkspace();

      const expand = String(store.reads[0]?.parameters.$expand ?? "");
      const expanded = expand.split(/[^A-Za-z_]+/);
      assert.deepEqual(
        PAGE_READ_NAVIGATION.CHAIN_AND_REGISTERS.filter(name => expanded.includes(name)),
        [],
      );
    });
  });

  QUnit.module("readStories", () => {
    /** The chain is picked from the workspace's own stories; any other list lets a foreign story be selected. */
    QUnit.test("reads the page row's stories navigation", async assert => {
      const store = buildServiceStore();

      await new ProjectViewService(store.model).readStories(buildPageRow());

      assert.deepEqual(
        store.reads.map(read => [read.kind, read.path]),
        [["list", STORY_ORDER.NAVIGATION]],
      );
    });

    /** The default falls to the newest story, which is last only in sprint-then-story order; store order picks an arbitrary one. */
    QUnit.test("orders the stories by sprint position, then story position", async assert => {
      const store = buildServiceStore();

      await new ProjectViewService(store.model).readStories(buildPageRow());

      assert.deepEqual(store.reads[0]?.order, [...STORY_ORDER.SORT]);
    });

    /** The chain binds by the Milestone key and the route carries the qualified story, so each row needs both, in the order read. */
    QUnit.test("returns each story's key and qualified reference in the order read", async assert => {
      const store = buildServiceStore();

      const stories = await new ProjectViewService(store.model).readStories(buildPageRow());

      assert.deepEqual(stories, buildStoryRows());
    });

    /** The controller raises the chain's own failure strip from this rejection. */
    QUnit.test("rejects when the stories read fails", async assert => {
      const store = buildServiceStore();
      store.rejectNextRead(READ_FAILURE.MESSAGE);

      const outcome = await new ProjectViewService(store.model)
        .readStories(buildPageRow())
        .then(
          () => "resolved",
          (error: Error) => error.message,
        );

      assert.strictEqual(outcome, READ_FAILURE.MESSAGE);
    });
  });

  QUnit.module("readSprintBuildTaskId", () => {
    /** The Subtasks table lists the build stage's steps; any other Task, or another story's build, shows the wrong steps. */
    QUnit.test("returns the story's own sprint-build Task", async assert => {
      const store = buildServiceStore();

      const taskId = await new ProjectViewService(store.model).readSprintBuildTaskId(
        STORY_ROW.NEXT_ACTION.ID,
      );

      assert.strictEqual(taskId, SPRINT_BUILD_TASK.NEXT_ACTION_ID);
    });

    /** A story with stages but no build renders no Subtask table; another stage's Task would show steps that are not its build's. */
    QUnit.test("returns null for a story whose stages hold no build", async assert => {
      const store = buildServiceStore();

      const taskId = await new ProjectViewService(store.model).readSprintBuildTaskId(
        STORY_ROW.NEWEST.ID,
      );

      assert.strictEqual(taskId, null);
    });

    /** A chainless story renders no Subtask table; another story's build would fill one with foreign steps. */
    QUnit.test("returns null for a chainless story", async assert => {
      const store = buildServiceStore();

      const taskId = await new ProjectViewService(store.model).readSprintBuildTaskId(
        STORY_ROW.CHAINLESS.ID,
      );

      assert.strictEqual(taskId, null);
    });
  });

  QUnit.module("readCurrentInitiative", () => {
    /** Add Story and Complete are invoked on this context; any other Initiative takes the write. */
    QUnit.test("binds the Initiative the page row names as current", async assert => {
      const store = buildServiceStore();
      const page = buildPageRow({ currentInitiativeID: PAGE_ROW.CURRENT_INITIATIVE_ID });

      const initiative = await new ProjectViewService(store.model).readCurrentInitiative(page);

      assert.strictEqual(initiative.getPath(), PAGE_ROW.CURRENT_INITIATIVE_PATH);
      assert.deepEqual(
        store.reads.map(read => [read.kind, read.path]),
        [["context", PAGE_ROW.CURRENT_INITIATIVE_PATH]],
      );
    });
  });

  QUnit.module("readNextActionStory", () => {
    /** The chain opens on this story when the route names none; another property opens it nowhere. */
    QUnit.test("returns the story the page row's next action names", async assert => {
      const store = buildServiceStore();
      const page = buildPageRow({ nextActionStory: PAGE_ROW.NEXT_ACTION_STORY });

      const story = await new ProjectViewService(store.model).readNextActionStory(page);

      assert.strictEqual(story, PAGE_ROW.NEXT_ACTION_STORY);
    });

    /** With nothing left to do the chain falls back to the newest story, which it does only on null. */
    QUnit.test("returns null when the workspace has nothing left to do", async assert => {
      const store = buildServiceStore();
      const page = buildPageRow({ nextActionStory: null });

      const story = await new ProjectViewService(store.model).readNextActionStory(page);

      assert.strictEqual(story, null);
    });
  });

  QUnit.module("refreshPage", () => {
    /** The page re-reads only what the action changed; a dropped or swapped path leaves that part of the header stale. */
    QUnit.test("asks the page row to re-read exactly the paths it is given", async assert => {
      const store = buildServiceStore();
      const { page, calls } = buildReReadPageRow();

      await new ProjectViewService(store.model).refreshPage(page, INITIATIVE_REREAD.COMPLETE);

      assert.deepEqual(calls, [[...INITIATIVE_REREAD.COMPLETE]]);
      assert.deepEqual(store.reads, [], "no read of its own beside the re-read");
    });
  });
});
