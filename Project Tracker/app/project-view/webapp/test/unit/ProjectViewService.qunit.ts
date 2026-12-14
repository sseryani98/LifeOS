/// <reference types="qunit" />
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import { INITIATIVE_SIDE_EFFECTS } from "com/lifeos/projecttracker/projectview/model/constants";
import MessageType from "sap/ui/core/message/MessageType";

import {
  ADDED_STORY,
  COMPLETION_INPUT,
  INITIATIVE_REREAD,
  PAGE_READ_NAVIGATION,
  PAGE_ROW,
  PLANNING_FAILURE,
  PLANNING_ID,
  PLANNING_MESSAGE,
  PLANNING_READ,
  PRIOR_SPRINT,
  READ_FAILURE,
  READ_WINDOW,
  SERVICE_PATH,
  SPRINT_BUILD_TASK,
  SPRINT_PLAN,
  STORY_ORDER,
  STORY_ROW,
  WORKSPACE_ROW_PATH,
  WRITE_PATH,
} from "../data/constants";
import {
  buildEmptyStore,
  buildPageRow,
  buildServiceStore,
  buildStoryRows,
} from "../support/odataStoreFakes";
import { buildOperationHarness } from "../support/operationFakes";
import {
  buildPlanningSource,
  buildSprintStories,
} from "../support/sprintPlanningFakes";
import type { OperationHarness } from "../support/types";

/**
 * Reads what each bound operation targeted and how often it was invoked.
 * @param harness the write harness
 * @returns one [path, invoke count] pair per bound operation
 */
const readInvocations = (harness: OperationHarness): Array<[string, number]> =>
  harness.operations.map(operation => [operation.path, operation.invokeCount]);

/**
 * Reads the parameters the first operation was sent, as an object so order does not count.
 * @param harness the write harness
 * @returns the parameters by name, or undefined when no operation was bound
 */
const readSentParameters = (
  harness: OperationHarness,
): Record<string, unknown> | undefined => {
  const [operation] = harness.operations;
  return operation ? Object.fromEntries(operation.parameters) : undefined;
};

/**
 * Reads a side-effects list as a set: which paths it names counts, not their order.
 * @param paths the side-effects list
 * @returns each path as text, sorted
 */
const readPathSet = (paths: readonly unknown[]): string[] =>
  paths.map(path => JSON.stringify(path)).sort();

QUnit.module("ProjectViewService", () => {
  QUnit.module("INITIATIVE_SIDE_EFFECTS", () => {
    /** The spec fixes each list's paths and order; a refactor of the shared groups must not reorder or drop one. */
    QUnit.test(
      "names Plan Sprint's refresh paths in the spec's order",
      assert => {
        assert.deepEqual(
          INITIATIVE_SIDE_EFFECTS.PLAN_SPRINT,
          INITIATIVE_REREAD.PLAN_SPRINT,
        );
      },
    );

    /** Completion re-reads the closed sprint's open work; losing it leaves the warning lists stale. */
    QUnit.test(
      "names completion's refresh paths in the spec's order",
      assert => {
        assert.deepEqual(
          INITIATIVE_SIDE_EFFECTS.COMPLETE,
          INITIATIVE_REREAD.COMPLETE,
        );
      },
    );

    /** A story added to the current sprint is incomplete work the Complete Sprint warning must name without a reload. */
    QUnit.test(
      "names Add Story's refresh paths in the spec's order",
      assert => {
        assert.deepEqual(
          INITIATIVE_SIDE_EFFECTS.ADD_STORY,
          INITIATIVE_REREAD.ADD_STORY,
        );
      },
    );
  });

  QUnit.module("readWorkspace", () => {
    /** The whole page binds to this one row; any other row would render the wrong workspace. */
    QUnit.test(
      "returns the first workspace row the store holds",
      async assert => {
        const store = buildServiceStore();

        const context = await new ProjectViewService(
          store.model,
        ).readWorkspace();

        assert.strictEqual(context?.getPath(), WORKSPACE_ROW_PATH.FIRST);
      },
    );

    /** An empty store must leave the page unbound, not hand the controller a context that is not there. */
    QUnit.test(
      "returns undefined when the store holds no workspace",
      async assert => {
        const store = buildEmptyStore();

        const context = await new ProjectViewService(
          store.model,
        ).readWorkspace();

        assert.strictEqual(context, undefined);
      },
    );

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
        store.reads.map(read => [
          read.kind,
          read.path,
          read.start,
          read.length,
        ]),
        [
          [
            "list",
            SERVICE_PATH.PROJECT_VIEW,
            READ_WINDOW.START,
            READ_WINDOW.LENGTH,
          ],
        ],
      );
    });

    /** Every table reads its own navigation; expanded here too, each row is read twice and the page read grows with every register. */
    QUnit.test("expands no chain or register navigation", async assert => {
      const store = buildServiceStore();

      await new ProjectViewService(store.model).readWorkspace();

      const expand = String(store.reads[0]?.parameters.$expand ?? "");
      const expanded = expand.split(/[^A-Za-z_]+/);
      assert.deepEqual(
        PAGE_READ_NAVIGATION.CHAIN_AND_REGISTERS.filter(name =>
          expanded.includes(name),
        ),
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
    QUnit.test(
      "orders the stories by sprint position, then story position",
      async assert => {
        const store = buildServiceStore();

        await new ProjectViewService(store.model).readStories(buildPageRow());

        assert.deepEqual(store.reads[0]?.order, [...STORY_ORDER.SORT]);
      },
    );

    /** The chain binds by the Milestone key and the route carries the qualified story, so each row needs both, in the order read. */
    QUnit.test(
      "returns each story's key and qualified reference in the order read",
      async assert => {
        const store = buildServiceStore();

        const stories = await new ProjectViewService(store.model).readStories(
          buildPageRow(),
        );

        assert.deepEqual(stories, buildStoryRows());
      },
    );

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

      const taskId = await new ProjectViewService(
        store.model,
      ).readSprintBuildTaskId(STORY_ROW.NEXT_ACTION.ID);

      assert.strictEqual(taskId, SPRINT_BUILD_TASK.NEXT_ACTION_ID);
    });

    /** A story with stages but no build renders no Subtask table; another stage's Task would show steps that are not its build's. */
    QUnit.test(
      "returns null for a story whose stages hold no build",
      async assert => {
        const store = buildServiceStore();

        const taskId = await new ProjectViewService(
          store.model,
        ).readSprintBuildTaskId(STORY_ROW.NEWEST.ID);

        assert.strictEqual(taskId, null);
      },
    );

    /** A chainless story renders no Subtask table; another story's build would fill one with foreign steps. */
    QUnit.test("returns null for a chainless story", async assert => {
      const store = buildServiceStore();

      const taskId = await new ProjectViewService(
        store.model,
      ).readSprintBuildTaskId(STORY_ROW.CHAINLESS.ID);

      assert.strictEqual(taskId, null);
    });
  });

  QUnit.module("readNextActionStory", () => {
    /** The chain opens on this story when the route names none; another property opens it nowhere. */
    QUnit.test(
      "returns the story the page row's next action names",
      async assert => {
        const store = buildServiceStore();
        const page = buildPageRow({
          nextActionStory: PAGE_ROW.NEXT_ACTION_STORY,
        });

        const story = await new ProjectViewService(
          store.model,
        ).readNextActionStory(page);

        assert.strictEqual(story, PAGE_ROW.NEXT_ACTION_STORY);
      },
    );

    /** With nothing left to do the chain falls back to the newest story, which it does only on null. */
    QUnit.test(
      "returns null when the workspace has nothing left to do",
      async assert => {
        const store = buildServiceStore();
        const page = buildPageRow({ nextActionStory: null });

        const story = await new ProjectViewService(
          store.model,
        ).readNextActionStory(page);

        assert.strictEqual(story, null);
      },
    );
  });

  QUnit.module("readPlanningSource", hooks => {
    const state: { harness?: OperationHarness } = {};
    hooks.afterEach(() => {
      state.harness?.restore();
    });

    /** The dialog pre-fills, offers targets and checks IDs from this snapshot; anything else answered here misleads all three. */
    QUnit.test("answers the page's planning snapshot", async assert => {
      state.harness = buildOperationHarness(
        buildPlanningSource({
          priorSprintOpenWork: [...PRIOR_SPRINT.OPEN_WORK],
        }),
      );

      const source = await new ProjectViewService(
        state.harness.model,
      ).readPlanningSource(state.harness.page);

      assert.deepEqual(
        source,
        buildPlanningSource({
          priorSprintOpenWork: [...PRIOR_SPRINT.OPEN_WORK],
        }),
      );
    });

    /** The notice, the pre-fill and the workspace-wide duplicate check each need their part; every sprint is read, closed ones included. */
    QUnit.test(
      "reads the page row's sprint, open work and every sprint's story IDs",
      async assert => {
        state.harness = buildOperationHarness(buildPlanningSource());

        await new ProjectViewService(state.harness.model).readPlanningSource(
          state.harness.page,
        );

        const [read] = state.harness.reads;
        const selected = String(read?.parameters.$select ?? "").split(",");
        const expand = String(read?.parameters.$expand ?? "");
        assert.strictEqual(read?.path, PAGE_ROW.PATH);
        assert.deepEqual(
          PLANNING_READ.SELECTED.filter(name => !selected.includes(name)),
          [],
          "the current sprint and the open work are selected",
        );
        assert.deepEqual(
          PLANNING_READ.EXPANDED.filter(name => !expand.includes(name)),
          [],
          "every sprint is expanded with its status and its stories' IDs",
        );
        assert.notOk(
          expand.includes("$filter"),
          "no sprint is filtered out of the duplicate check",
        );
      },
    );

    /** The open-work notice is read fresh on every open; a cached snapshot shows work another write already closed. */
    QUnit.test("reads the server again on every call", async assert => {
      state.harness = buildOperationHarness(buildPlanningSource());
      const service = new ProjectViewService(state.harness.model);

      await service.readPlanningSource(state.harness.page);
      await service.readPlanningSource(state.harness.page);

      assert.strictEqual(
        state.harness.reads.reduce((total, read) => total + read.requests, 0),
        2,
      );
    });
  });

  QUnit.module("submitSprintPlan", hooks => {
    const state: { harness?: OperationHarness } = {};
    hooks.afterEach(() => {
      state.harness?.restore();
    });

    /**
     * Builds the plan a Plan Sprint save submits.
     * @returns the plan, with fresh story rows
     */
    const buildPlan = () => ({
      name: SPRINT_PLAN.NAME,
      goal: SPRINT_PLAN.GOAL,
      branch: SPRINT_PLAN.BRANCH,
      stories: buildSprintStories(),
    });

    /** A sprint is written into the page's own workspace through the Workspace-bound action, once. */
    QUnit.test(
      "invokes planSprint once on the page's own workspace",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke();

        await new ProjectViewService(state.harness.model).submitSprintPlan(
          state.harness.page,
          buildPlan(),
        );

        assert.deepEqual(readInvocations(state.harness), [
          [WRITE_PATH.PLAN_SPRINT, 1],
        ]);
      },
    );

    /** Positions are the server's to compute from the row order, so the rows go in order and nothing else rides along. */
    QUnit.test(
      "sends name, goal, branch and the rows in order as its only parameters",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke();

        await new ProjectViewService(state.harness.model).submitSprintPlan(
          state.harness.page,
          buildPlan(),
        );

        assert.deepEqual(readSentParameters(state.harness), {
          name: SPRINT_PLAN.NAME,
          goal: SPRINT_PLAN.GOAL,
          branch: SPRINT_PLAN.BRANCH,
          stories: buildSprintStories(),
        });
      },
    );

    /** The header must name the new sprint without a reload; a dropped path leaves it stale, a whole-row re-read reloads every table. */
    QUnit.test(
      "re-reads the sprint, open work, next action, health and tables once, after the sprint lands",
      async assert => {
        state.harness = buildOperationHarness();

        const planning = new ProjectViewService(
          state.harness.model,
        ).submitSprintPlan(state.harness.page, buildPlan());
        const rereadsBeforeLanding = state.harness.sideEffects.length;
        state.harness.resolveInvoke();
        await planning;

        assert.strictEqual(rereadsBeforeLanding, 0);
        assert.deepEqual(state.harness.sideEffects.map(readPathSet), [
          readPathSet(INITIATIVE_REREAD.PLAN_SPRINT),
        ]);
        assert.strictEqual(
          state.harness.countRefreshes(),
          0,
          "no whole-page refresh stands in for it",
        );
      },
    );

    /** A refused sprint creates nothing; the dialog keeps the rows only if the refusal reaches it, and nothing needs re-reading. */
    QUnit.test(
      "rejects with the server's refusal and re-reads nothing",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.rejectInvoke(PLANNING_FAILURE.STORY_DUPLICATE);

        const outcome = await new ProjectViewService(state.harness.model)
          .submitSprintPlan(state.harness.page, buildPlan())
          .then(
            () => "resolved",
            (error: Error) => error.message,
          );

        assert.strictEqual(outcome, PLANNING_FAILURE.STORY_DUPLICATE);
        assert.deepEqual(state.harness.sideEffects, []);
      },
    );

    /** Open work left behind is shown once as a warning box; left on the model, the next write shows it again. */
    QUnit.test(
      "resolves with the save's warnings and clears them from the message model",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.addOtherMessage(
          PLANNING_MESSAGE.UNRELATED_ERROR,
          MessageType.Error,
        );
        state.harness.resolveInvoke([PLANNING_MESSAGE.OPEN_WORK]);

        const warnings = await new ProjectViewService(
          state.harness.model,
        ).submitSprintPlan(state.harness.page, buildPlan());

        const left = state.harness.readMessageTexts();
        assert.deepEqual(warnings, [PLANNING_MESSAGE.OPEN_WORK]);
        assert.notOk(
          left.includes(PLANNING_MESSAGE.OPEN_WORK),
          "the warning is cleared",
        );
        assert.ok(
          left.includes(PLANNING_MESSAGE.UNRELATED_ERROR),
          "the unrelated error stays",
        );
      },
    );

    /** A save with no warning confirms with a toast; an invented warning would turn it into a warning box. */
    QUnit.test(
      "resolves with no warnings when the save raised none",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke();

        const warnings = await new ProjectViewService(
          state.harness.model,
        ).submitSprintPlan(state.harness.page, buildPlan());

        assert.deepEqual(warnings, []);
      },
    );

    /** A warning another write left is not this save's; returned, it turns the clean-save toast into its box and is lost. */
    QUnit.test(
      "returns only the warnings this save raised, leaving an earlier warning in place",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.addOtherMessage(
          PLANNING_MESSAGE.STALE_WARNING,
          MessageType.Warning,
        );
        state.harness.resolveInvoke([PLANNING_MESSAGE.OPEN_WORK]);

        const warnings = await new ProjectViewService(
          state.harness.model,
        ).submitSprintPlan(state.harness.page, buildPlan());

        assert.deepEqual(warnings, [PLANNING_MESSAGE.OPEN_WORK]);
        assert.ok(
          state.harness.readMessageTexts().includes(PLANNING_MESSAGE.STALE_WARNING),
          "the earlier warning stays on the model",
        );
      },
    );

    /** The sprint stands once planned, so a failed re-read must not read as a refusal; a resend would plan it twice. */
    QUnit.test(
      "rejects under the page-refresh key, invoking once, when the re-read fails after the sprint lands",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke();
        state.harness.rejectSideEffects();

        const outcome = await new ProjectViewService(state.harness.model)
          .submitSprintPlan(state.harness.page, buildPlan())
          .then(
            () => "resolved",
            (error: Error) => error.message,
          );

        assert.strictEqual(outcome, PLANNING_FAILURE.REFRESH_FAILED);
        assert.deepEqual(readInvocations(state.harness), [
          [WRITE_PATH.PLAN_SPRINT, 1],
        ]);
      },
    );
  });

  QUnit.module("addStory", hooks => {
    const state: { harness?: OperationHarness } = {};
    hooks.afterEach(() => {
      state.harness?.restore();
    });

    /** The target is chosen explicitly; aimed at the current sprint or the workspace instead, the story lands on the wrong sprint. */
    QUnit.test(
      "invokes addStory once on the chosen sprint, not the current one",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke();

        await new ProjectViewService(state.harness.model).addStory(
          state.harness.page,
          PLANNING_ID.PRIOR_ACTIVE,
          {
            ...ADDED_STORY,
          },
        );

        assert.deepEqual(readInvocations(state.harness), [
          [WRITE_PATH.ADD_STORY, 1],
        ]);
      },
    );

    /** Add Story takes four plain parameters; its position is the server's, and the actor is never named. */
    QUnit.test(
      "sends the story's four fields as its only parameters",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke();

        await new ProjectViewService(state.harness.model).addStory(
          state.harness.page,
          PLANNING_ID.PRIOR_ACTIVE,
          {
            ...ADDED_STORY,
          },
        );

        assert.deepEqual(readSentParameters(state.harness), { ...ADDED_STORY });
      },
    );

    /** A new story can become the next action; a dropped path leaves the card naming the old one without a reload. */
    QUnit.test(
      "re-reads the open work, next action and tables once, after the story lands",
      async assert => {
        state.harness = buildOperationHarness();

        const adding = new ProjectViewService(state.harness.model).addStory(
          state.harness.page,
          PLANNING_ID.PRIOR_ACTIVE,
          { ...ADDED_STORY },
        );
        const rereadsBeforeLanding = state.harness.sideEffects.length;
        state.harness.resolveInvoke();
        await adding;

        assert.strictEqual(rereadsBeforeLanding, 0);
        assert.deepEqual(state.harness.sideEffects.map(readPathSet), [
          readPathSet(INITIATIVE_REREAD.ADD_STORY),
        ]);
        assert.strictEqual(state.harness.countRefreshes(), 0);
      },
    );

    /** A story refused for a closed sprint writes nothing; the dialog must see the refusal or it reads as added. */
    QUnit.test(
      "rejects with the server's refusal and re-reads nothing",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.rejectInvoke(PLANNING_FAILURE.NOT_ACTIVE);

        const outcome = await new ProjectViewService(state.harness.model)
          .addStory(state.harness.page, PLANNING_ID.COMPLETE, {
            ...ADDED_STORY,
          })
          .then(
            () => "resolved",
            (error: Error) => error.message,
          );

        assert.strictEqual(outcome, PLANNING_FAILURE.NOT_ACTIVE);
        assert.deepEqual(state.harness.sideEffects, []);
      },
    );

    /** An Add Story save that warns shows a warning box, once; left on the model, the next write shows it again. */
    QUnit.test(
      "resolves with the save's warnings and clears them from the message model",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke([PLANNING_MESSAGE.OPEN_WORK]);

        const warnings = await new ProjectViewService(
          state.harness.model,
        ).addStory(state.harness.page, PLANNING_ID.PRIOR_ACTIVE, {
          ...ADDED_STORY,
        });

        assert.deepEqual(warnings, [PLANNING_MESSAGE.OPEN_WORK]);
        assert.notOk(
          state.harness.readMessageTexts().includes(PLANNING_MESSAGE.OPEN_WORK),
        );
      },
    );
  });

  QUnit.module("submitInitiativeCompletion", hooks => {
    const state: { harness?: OperationHarness } = {};
    hooks.afterEach(() => {
      state.harness?.restore();
    });

    /** Completion is the current sprint's transition; aimed at the workspace or another sprint, it closes the wrong one. */
    QUnit.test(
      "invokes complete once on the page's current sprint",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke();

        await new ProjectViewService(
          state.harness.model,
        ).submitInitiativeCompletion(
          state.harness.page,
          COMPLETION_INPUT.MERGE_COMMIT,
          COMPLETION_INPUT.TAG,
        );

        assert.deepEqual(readInvocations(state.harness), [
          [WRITE_PATH.COMPLETE, 1],
        ]);
      },
    );

    /** The merge commit and the tag are the git facts completion records, and this dialog is their only writer. */
    QUnit.test(
      "sends the merge commit and the tag as its only parameters",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke();

        await new ProjectViewService(
          state.harness.model,
        ).submitInitiativeCompletion(
          state.harness.page,
          COMPLETION_INPUT.MERGE_COMMIT,
          COMPLETION_INPUT.TAG,
        );

        assert.deepEqual(readSentParameters(state.harness), {
          mergeCommit: COMPLETION_INPUT.MERGE_COMMIT,
          tag: COMPLETION_INPUT.TAG,
        });
      },
    );

    /** A closed sprint is no longer current; a dropped path leaves the header naming it until a reload. */
    QUnit.test(
      "re-reads the sprint, its open work, the next action and the tables once, after completion lands",
      async assert => {
        state.harness = buildOperationHarness();

        const completing = new ProjectViewService(
          state.harness.model,
        ).submitInitiativeCompletion(
          state.harness.page,
          COMPLETION_INPUT.MERGE_COMMIT,
          COMPLETION_INPUT.TAG,
        );
        const rereadsBeforeLanding = state.harness.sideEffects.length;
        state.harness.resolveInvoke();
        await completing;

        assert.strictEqual(rereadsBeforeLanding, 0);
        assert.deepEqual(state.harness.sideEffects.map(readPathSet), [
          readPathSet(INITIATIVE_REREAD.COMPLETE),
        ]);
        assert.strictEqual(state.harness.countRefreshes(), 0);
      },
    );

    /** A completion missing its git facts is refused and changes nothing; the dialog must see the refusal or it reads as done. */
    QUnit.test(
      "rejects with the server's refusal and re-reads nothing",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.rejectInvoke(PLANNING_FAILURE.MERGE_COMMIT_REQUIRED);

        const outcome = await new ProjectViewService(state.harness.model)
          .submitInitiativeCompletion(
            state.harness.page,
            "",
            COMPLETION_INPUT.TAG,
          )
          .then(
            () => "resolved",
            (error: Error) => error.message,
          );

        assert.strictEqual(outcome, PLANNING_FAILURE.MERGE_COMMIT_REQUIRED);
        assert.deepEqual(state.harness.sideEffects, []);
      },
    );

    /** The dialog already named the open work before the write; the write's own warning must not surface again. */
    QUnit.test(
      "clears the completion's open-work warning from the message model",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.addOtherMessage(
          PLANNING_MESSAGE.UNRELATED_ERROR,
          MessageType.Error,
        );
        state.harness.resolveInvoke([PLANNING_MESSAGE.INCOMPLETE_WORK]);

        await new ProjectViewService(
          state.harness.model,
        ).submitInitiativeCompletion(
          state.harness.page,
          COMPLETION_INPUT.MERGE_COMMIT,
          COMPLETION_INPUT.TAG,
        );

        const left = state.harness.readMessageTexts();
        assert.notOk(
          left.includes(PLANNING_MESSAGE.INCOMPLETE_WORK),
          "the warning is cleared",
        );
        assert.ok(
          left.includes(PLANNING_MESSAGE.UNRELATED_ERROR),
          "the unrelated error stays",
        );
      },
    );

    /** A later save shows only its own warnings; the completion's, left behind, would ride along in the next sprint's box. */
    QUnit.test(
      "leaves no completion warning for a later sprint plan to show",
      async assert => {
        state.harness = buildOperationHarness();
        state.harness.resolveInvoke([PLANNING_MESSAGE.INCOMPLETE_WORK]);
        const service = new ProjectViewService(state.harness.model);
        await service.submitInitiativeCompletion(
          state.harness.page,
          COMPLETION_INPUT.MERGE_COMMIT,
          COMPLETION_INPUT.TAG,
        );
        state.harness.addPendingWarnings([PLANNING_MESSAGE.OPEN_WORK]);

        const warnings = await service.submitSprintPlan(state.harness.page, {
          name: SPRINT_PLAN.NAME,
          goal: SPRINT_PLAN.GOAL,
          branch: SPRINT_PLAN.BRANCH,
          stories: buildSprintStories(),
        });

        assert.deepEqual(warnings, [PLANNING_MESSAGE.OPEN_WORK]);
      },
    );
  });
});
