/// <reference types="qunit" />
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import CoreMessaging from "sap/ui/core/Messaging";
import Message from "sap/ui/core/message/Message";
import MessageType from "sap/ui/core/message/MessageType";

import {
  ACTION_PATH,
  ADDED_STORY,
  HEADER_INPUT,
  HEADER_ROW,
  PAGE_READ_EXPAND,
  PLANNING_ACTION_PATH,
  PLANNING_FAILURE,
  PLANNING_ID,
  PLANNING_MESSAGE,
  READ_FAILURE,
  READ_WINDOW,
  SERVICE_PATH,
  SPRINT_PLAN,
  WORKSPACE_ROW_PATH,
  WRITE_FAILURE,
} from "../data/constants";
import { readExpandOptions, readExpandSelect } from "../support/expandReader";
import { buildOperationHarness } from "../support/operationFakes";
import { buildSprintStories } from "../support/sprintPlanningFakes";
import {
  buildFakeContext,
  buildFakeODataModel,
} from "../support/projectViewFakes";
import type { OperationHarness } from "../support/types";

/**
 * Builds the write harness over a header row holding the workspace and its current sprint.
 * @returns the harness
 */
const buildHeaderHarness = (): OperationHarness =>
  buildOperationHarness({
    ID: HEADER_ROW.WORKSPACE_ID,
    currentInitiativeID: HEADER_ROW.CURRENT_INITIATIVE_ID,
  });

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
 * Reads the workspace once and returns the $expand it sent.
 * @returns the $expand the page read sent
 */
const readSentExpand = async (): Promise<string> => {
  const odata = buildFakeODataModel([]);
  await new ProjectViewService(odata.model).readWorkspace();
  return odata.parameters[0]?.$expand ?? "";
};

QUnit.module("ProjectViewService", () => {
  QUnit.module("readWorkspace", () => {
    /** The whole page binds to this one row; any other row would render the wrong workspace. */
    QUnit.test("returns the first workspace row the store holds", async assert => {
      const odata = buildFakeODataModel([
        buildFakeContext(WORKSPACE_ROW_PATH.FIRST),
        buildFakeContext(WORKSPACE_ROW_PATH.SECOND),
      ]);

      const context = await new ProjectViewService(odata.model).readWorkspace();

      assert.strictEqual(context?.getPath(), WORKSPACE_ROW_PATH.FIRST);
    });

    /** An empty store must leave the page unbound, not hand the controller a context that is not there. */
    QUnit.test("returns undefined when the store holds no workspace", async assert => {
      const odata = buildFakeODataModel([]);

      const context = await new ProjectViewService(odata.model).readWorkspace();

      assert.strictEqual(context, undefined);
    });

    /** The page reads one row through the project view; a wider window or another entity set reads what nothing renders. */
    QUnit.test("reads one row from the project view entity set", async assert => {
      const odata = buildFakeODataModel([]);

      await new ProjectViewService(odata.model).readWorkspace();

      assert.deepEqual(odata.reads, [
        {
          path: SERVICE_PATH.PROJECT_VIEW,
          start: READ_WINDOW.START,
          length: READ_WINDOW.LENGTH,
        },
      ]);
    });

    /** The controller raises the page's one failure strip from this rejection; swallowing it here would hide a dead backend. */
    QUnit.test("rejects when the store read fails", async assert => {
      const odata = buildFakeODataModel([]);
      odata.rejectNextRead(READ_FAILURE.MESSAGE);

      const outcome = await new ProjectViewService(odata.model)
        .readWorkspace()
        .then(
          () => "resolved",
          (error: Error) => error.message,
        );

      assert.strictEqual(outcome, READ_FAILURE.MESSAGE);
    });

    /** Without $orderby, stages and steps come in store order, unnoticed. */
    QUnit.test("orders every chain's stages and workflow steps by position", async assert => {
      const expand = await readSentExpand();

      assert.strictEqual(
        readExpandOptions(expand, PAGE_READ_EXPAND.TASKS).$orderby,
        PAGE_READ_EXPAND.POSITION_ORDER,
      );
      assert.strictEqual(
        readExpandOptions(expand, PAGE_READ_EXPAND.SUBTASKS).$orderby,
        PAGE_READ_EXPAND.POSITION_ORDER,
      );
    });

    /** What is never read cannot render: no derived status, no step command. */
    QUnit.test("never selects a story's status nor a workflow step's driver or human flag", async assert => {
      const expand = await readSentExpand();

      assert.notOk(
        readExpandSelect(expand, PAGE_READ_EXPAND.MILESTONES).includes(PAGE_READ_EXPAND.DERIVED_STATUS),
      );
      assert.notOk(
        readExpandSelect(expand, PAGE_READ_EXPAND.SUBTASK_STEP).includes(PAGE_READ_EXPAND.DRIVER),
      );
      assert.notOk(
        readExpandSelect(expand, PAGE_READ_EXPAND.SUBTASKS).includes(PAGE_READ_EXPAND.REQUIRES_HUMAN),
      );
      assert.ok(
        readExpandSelect(expand, PAGE_READ_EXPAND.TASK_STEP).includes(PAGE_READ_EXPAND.DRIVER),
        "a stage row still reads its driver",
      );
      assert.ok(
        readExpandSelect(expand, PAGE_READ_EXPAND.MILESTONES).includes(PAGE_READ_EXPAND.STORY_ID),
        "the stories are still read",
      );
      assert.ok(
        readExpandSelect(expand, PAGE_READ_EXPAND.SUBTASK_STEP).includes(PAGE_READ_EXPAND.STEP_NAME),
        "the workflow steps are still read",
      );
    });

    /** Without the actor's kind, every human row silently reads as machine. */
    QUnit.test("expands each activity's actor with its kind", async assert => {
      const expand = await readSentExpand();

      assert.ok(
        readExpandSelect(expand, PAGE_READ_EXPAND.ACTIVITY_ACTOR).includes(PAGE_READ_EXPAND.ACTOR_KIND),
      );
    });

    /** A missing expand blanks the Scope cell and its link opens nothing. */
    QUnit.test("expands each defect's and decision's story and sprint for its Scope", async assert => {
      const expand = await readSentExpand();

      assert.ok(
        readExpandSelect(expand, PAGE_READ_EXPAND.DEFECT_MILESTONE).includes(PAGE_READ_EXPAND.STORY_ID),
      );
      assert.ok(
        readExpandSelect(expand, PAGE_READ_EXPAND.DEFECT_INITIATIVE).includes(PAGE_READ_EXPAND.SPRINT_NAME),
      );
      assert.ok(
        readExpandSelect(expand, PAGE_READ_EXPAND.DECISION_MILESTONE).includes(PAGE_READ_EXPAND.STORY_ID),
      );
    });
  });

  QUnit.module("saveFocus", () => {
    /** Current Focus belongs to the workspace; the project view has no write path, so a save aimed there is lost. */
    QUnit.test("invokes saveFocus once on the page's own workspace", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).saveFocus(
        harness.page,
        HEADER_INPUT.FOCUS_TEXT,
      );

      assert.deepEqual(readInvocations(harness), [[ACTION_PATH.SAVE_FOCUS, 1]]);
    });

    /** The form writes the focus and nothing else, and never names an actor: the server writes as the human, unconditionally. */
    QUnit.test("sends the focus text as its only parameter", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).saveFocus(
        harness.page,
        HEADER_INPUT.FOCUS_TEXT,
      );

      assert.deepEqual(readSentParameters(harness), {
        currentFocus: HEADER_INPUT.FOCUS_TEXT,
      });
    });

    /** Clearing the focus is a legal save that still records a focus change, so an empty value must reach the server, not be skipped. */
    QUnit.test("still saves an emptied focus", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).saveFocus(
        harness.page,
        HEADER_INPUT.FOCUS_CLEARED,
      );

      assert.deepEqual(readInvocations(harness), [[ACTION_PATH.SAVE_FOCUS, 1]]);
      assert.ok(
        [HEADER_INPUT.FOCUS_CLEARED, null].includes(
          readSentParameters(harness)?.currentFocus as "" | null,
        ),
        "an emptied focus is sent as empty or null",
      );
    });

    /** The section shows the new text and its change date only if the page reads again, and only after the write has landed. */
    QUnit.test("re-reads the page once, after the save lands", async assert => {
      const harness = buildHeaderHarness();

      const saving = new ProjectViewService(harness.model).saveFocus(
        harness.page,
        HEADER_INPUT.FOCUS_TEXT,
      );
      const rereadsBeforeLanding = harness.readRereadCount();
      harness.resolveInvoke();
      await saving;

      assert.strictEqual(rereadsBeforeLanding, 0);
      assert.strictEqual(harness.readRereadCount(), 1);
    });
  });

  QUnit.module("addNarrativeEntry", () => {
    /** A narrative entry is the workspace's history; written anywhere else it never reaches the activity log. */
    QUnit.test("invokes addNarrativeEntry once on the page's own workspace", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).addNarrativeEntry(
        harness.page,
        HEADER_INPUT.NARRATIVE_KIND,
        HEADER_INPUT.NARRATIVE_TEXT,
      );

      assert.deepEqual(readInvocations(harness), [
        [ACTION_PATH.ADD_NARRATIVE_ENTRY, 1],
      ]);
    });

    /** The kind is the server's to accept or refuse and the actor is never the page's to name, so only kind and text travel. */
    QUnit.test("sends the kind and the text as its only parameters", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).addNarrativeEntry(
        harness.page,
        HEADER_INPUT.NARRATIVE_KIND,
        HEADER_INPUT.NARRATIVE_TEXT,
      );

      assert.deepEqual(readSentParameters(harness), {
        kind: HEADER_INPUT.NARRATIVE_KIND,
        text: HEADER_INPUT.NARRATIVE_TEXT,
      });
    });

    /** A refused entry writes nothing; the dialog can say why only if the refusal reaches it instead of reading as success. */
    QUnit.test("rejects with the server's refusal", async assert => {
      const harness = buildHeaderHarness();
      harness.rejectInvoke(WRITE_FAILURE.TEXT_REQUIRED);

      const outcome = await new ProjectViewService(harness.model)
        .addNarrativeEntry(harness.page, HEADER_INPUT.NARRATIVE_KIND, "")
        .then(
          () => "resolved",
          (error: Error) => error.message,
        );

      assert.strictEqual(outcome, WRITE_FAILURE.TEXT_REQUIRED);
    });

    /** The new entry changes what the page reads, so the page reads again once it lands. */
    QUnit.test("re-reads the page once, after the entry lands", async assert => {
      const harness = buildHeaderHarness();

      const adding = new ProjectViewService(harness.model).addNarrativeEntry(
        harness.page,
        HEADER_INPUT.NARRATIVE_KIND,
        HEADER_INPUT.NARRATIVE_TEXT,
      );
      const rereadsBeforeLanding = harness.readRereadCount();
      harness.resolveInvoke();
      await adding;

      assert.strictEqual(rereadsBeforeLanding, 0);
      assert.strictEqual(harness.readRereadCount(), 1);
    });
  });

  QUnit.module("submitInitiativeCompletion", () => {
    /** Completion is the current sprint's transition; aimed at the workspace or another sprint, it closes the wrong one. */
    QUnit.test("invokes complete once on the page's current sprint", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).submitInitiativeCompletion(
        harness.page,
        HEADER_INPUT.MERGE_COMMIT,
        HEADER_INPUT.TAG,
      );

      assert.deepEqual(readInvocations(harness), [[ACTION_PATH.COMPLETE, 1]]);
    });

    /** The merge commit and the tag are the git facts completion records, and this form is their only writer. */
    QUnit.test("sends the merge commit and the tag as its only parameters", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).submitInitiativeCompletion(
        harness.page,
        HEADER_INPUT.MERGE_COMMIT,
        HEADER_INPUT.TAG,
      );

      assert.deepEqual(readSentParameters(harness), {
        mergeCommit: HEADER_INPUT.MERGE_COMMIT,
        tag: HEADER_INPUT.TAG,
      });
    });

    /** A completion missing its git facts is refused and changes nothing; the dialog must see the refusal or it reads as done. */
    QUnit.test("rejects with the server's refusal", async assert => {
      const harness = buildHeaderHarness();
      harness.rejectInvoke(WRITE_FAILURE.MERGE_COMMIT_REQUIRED);

      const outcome = await new ProjectViewService(harness.model)
        .submitInitiativeCompletion(harness.page, "", HEADER_INPUT.TAG)
        .then(
          () => "resolved",
          (error: Error) => error.message,
        );

      assert.strictEqual(outcome, WRITE_FAILURE.MERGE_COMMIT_REQUIRED);
    });

    /** A completed sprint is no longer the current one, so the header reads again once the transition lands. */
    QUnit.test("re-reads the page once, after completion lands", async assert => {
      const harness = buildHeaderHarness();

      const completing = new ProjectViewService(
        harness.model,
      ).submitInitiativeCompletion(
        harness.page,
        HEADER_INPUT.MERGE_COMMIT,
        HEADER_INPUT.TAG,
      );
      const rereadsBeforeLanding = harness.readRereadCount();
      harness.resolveInvoke();
      await completing;

      assert.strictEqual(rereadsBeforeLanding, 0);
      assert.strictEqual(harness.readRereadCount(), 1);
      // The whole row: sprint, health and queue all move once a sprint closes.
      assert.deepEqual(harness.readSideEffects(), [
        [{ $NavigationPropertyPath: "" }],
      ]);
    });
  });

  QUnit.module("submitSprintPlan", () => {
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

    /** A sprint is written into the page's own workspace, never one the dialog picks, and through one write. */
    QUnit.test("invokes planSprint once on the page's own workspace", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).submitSprintPlan(harness.page, buildPlan());

      assert.deepEqual(readInvocations(harness), [[PLANNING_ACTION_PATH.PLAN_SPRINT, 1]]);
    });

    /** Positions are the server's to compute from the row order, and the actor is never the page's to name. */
    QUnit.test("sends name, goal, branch and the rows in order as its only parameters", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).submitSprintPlan(harness.page, buildPlan());

      assert.deepEqual(readSentParameters(harness), {
        name: SPRINT_PLAN.NAME,
        goal: SPRINT_PLAN.GOAL,
        branch: SPRINT_PLAN.BRANCH,
        stories: buildSprintStories(),
      });
    });

    /** A refused sprint creates nothing; the dialog can keep the rows and say why only if the refusal reaches it. */
    QUnit.test("rejects with the server's refusal", async assert => {
      const harness = buildHeaderHarness();
      harness.rejectInvoke(PLANNING_FAILURE.STORY_DUPLICATE);

      const outcome = await new ProjectViewService(harness.model)
        .submitSprintPlan(harness.page, buildPlan())
        .then(
          () => "resolved",
          (error: Error) => error.message,
        );

      assert.strictEqual(outcome, PLANNING_FAILURE.STORY_DUPLICATE);
    });

    /** The new sprint takes the highest position, so the header names it only once the page reads again after the write. */
    QUnit.test("re-reads the page once, after the sprint lands", async assert => {
      const harness = buildHeaderHarness();

      const planning = new ProjectViewService(harness.model).submitSprintPlan(
        harness.page,
        buildPlan(),
      );
      const rereadsBeforeLanding = harness.readRereadCount();
      harness.resolveInvoke();
      await planning;

      assert.strictEqual(rereadsBeforeLanding, 0);
      assert.strictEqual(harness.readRereadCount(), 1);
    });

    /** Only the save's warnings are open work left behind, and each is taken off the model so the next write does not show it again. */
    QUnit.test("resolves with the warnings alone and clears them from the message model", async assert => {
      const harness = buildHeaderHarness();
      const warning = new Message({ message: PLANNING_MESSAGE.OPEN_WORK, type: MessageType.Warning });
      const error = new Message({ message: PLANNING_MESSAGE.UNRELATED_ERROR, type: MessageType.Error });
      CoreMessaging.addMessages([warning, error]);
      harness.resolveInvoke();

      try {
        const warnings = await new ProjectViewService(harness.model).submitSprintPlan(
          harness.page,
          buildPlan(),
        );
        const left = (CoreMessaging.getMessageModel().getData() as Message[]).map(message =>
          message.getMessage(),
        );

        assert.deepEqual(warnings, [PLANNING_MESSAGE.OPEN_WORK]);
        assert.ok(left.includes(PLANNING_MESSAGE.UNRELATED_ERROR), "the unrelated error stays");
        assert.notOk(left.includes(PLANNING_MESSAGE.OPEN_WORK), "the warning is cleared");
      } finally {
        CoreMessaging.removeMessages([warning, error]);
      }
    });
  });

  QUnit.module("addStory", () => {
    /** The target is chosen explicitly; aimed at the current sprint or the workspace instead, the story lands on the wrong sprint. */
    QUnit.test("invokes addStory once on the chosen sprint, not the current one", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).addStory(harness.page, PLANNING_ID.PRIOR_ACTIVE, {
        ...ADDED_STORY,
      });

      assert.deepEqual(readInvocations(harness), [[PLANNING_ACTION_PATH.ADD_STORY, 1]]);
    });

    /** Add Story writes one story's four fields; its position is the server's, and the actor is never named. */
    QUnit.test("sends the story's four fields as its only parameters", async assert => {
      const harness = buildHeaderHarness();
      harness.resolveInvoke();

      await new ProjectViewService(harness.model).addStory(harness.page, PLANNING_ID.PRIOR_ACTIVE, {
        ...ADDED_STORY,
      });

      assert.deepEqual(readSentParameters(harness), { ...ADDED_STORY });
    });

    /** A story refused for a closed sprint writes nothing; the dialog must see the refusal or it reads as added. */
    QUnit.test("rejects with the server's refusal", async assert => {
      const harness = buildHeaderHarness();
      harness.rejectInvoke(PLANNING_FAILURE.NOT_ACTIVE);

      const outcome = await new ProjectViewService(harness.model)
        .addStory(harness.page, PLANNING_ID.COMPLETE, { ...ADDED_STORY })
        .then(
          () => "resolved",
          (error: Error) => error.message,
        );

      assert.strictEqual(outcome, PLANNING_FAILURE.NOT_ACTIVE);
    });

    /** The added story joins the sprint's queue and health, which the page shows only after reading again. */
    QUnit.test("re-reads the page once, after the story lands", async assert => {
      const harness = buildHeaderHarness();

      const adding = new ProjectViewService(harness.model).addStory(
        harness.page,
        PLANNING_ID.PRIOR_ACTIVE,
        { ...ADDED_STORY },
      );
      const rereadsBeforeLanding = harness.readRereadCount();
      harness.resolveInvoke();
      await adding;

      assert.strictEqual(rereadsBeforeLanding, 0);
      assert.strictEqual(harness.readRereadCount(), 1);
    });
  });
});
