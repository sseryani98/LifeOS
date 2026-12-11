import type cds from "@sap/cds";

import { CompleteStageVerb } from "../../../../mcp/verbs/completeStage.js";
import { CompleteSubtaskVerb } from "../../../../mcp/verbs/completeSubtask.js";
import { NextActionVerb } from "../../../../mcp/verbs/nextAction.js";
import { ReopenStageVerb } from "../../../../mcp/verbs/reopenStage.js";
import { StartStageVerb } from "../../../../mcp/verbs/startStage.js";
import { SPRINT } from "../../migration/data/financialPlannerSnapshot.js";
import { STORE_TABLES } from "../../../shared/data/storeTables.js";
import { ACTORS, STORY_REFERENCE } from "../../../shared/data/world.js";
import {
  COMPLETION_FACTS,
  FOCUS_INPUT,
  FORM_STATUS,
  FRM_KEY,
  HEADER_ACTIVITY_KIND,
  INITIATIVE_STATUS,
  NARRATIVE_INPUT,
  NARRATIVE_KINDS,
  PARTIAL_COMPLETION_FACTS,
  WRONG_KIND_KEYS,
} from "../../../shared/data/workspaceHeader.js";
import { readActivityLog } from "../../../shared/support/readTracker.js";
import { setChainStates } from "../../../shared/support/seedWorld.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import {
  FIRST_STEP,
  REOPEN_REASON,
  STAGE,
  WHOLE_CHAIN_COMPLETE,
} from "../data/chainStates.js";
import {
  BOTH_FACTS_BLANK,
  CLEARING_FOCUS_VALUES,
  COMPLETION_TARGET,
  EMPTY_NARRATIVE_TEXTS,
  NON_NARRATIVE_KINDS,
  REFUSED_COMPLETIONS,
  SECOND_OPEN_STORY,
  SECOND_OPEN_STORY_REFERENCE,
  UNCHANGED_FOCUS_RESENDS,
  UNKNOWN_TARGET_ID,
} from "../data/workspaceHeaderForm.js";
import {
  activitiesWrittenBetween,
  changedTablesBetween,
  warningTextOf,
} from "../support/formEffects.js";
import {
  addNarrativeEntry,
  addNarrativeEntryExpectingRejection,
  completeInitiative,
  completeInitiativeExpectingRejection,
  saveFocus,
  saveFocusExpectingRejection,
} from "../support/headerActions.js";
import { nextActionOf } from "../support/readNextAction.js";
import { seedDayOneWorld, type DayOneWorld } from "../support/seedDayOneWorld.js";
import { seedExtraStory } from "../support/seedExtraStory.js";
import {
  readInitiativeRow,
  readStoreFootprint,
  readWorkspaceRow,
} from "../support/storeFootprint.js";
import { buildVerbContext, expectSuccess } from "../support/verbHarness.js";

const completeStage = new CompleteStageVerb();
const completeSubtask = new CompleteSubtaskVerb();
const nextAction = new NextActionVerb();
const reopenStage = new ReopenStageVerb();
const startStage = new StartStageVerb();

describe("the workspace header form", () => {
  let service: cds.Service;
  let world: DayOneWorld;
  let context: ReturnType<typeof buildVerbContext>;

  beforeAll(async () => {
    await trackerServer;
    service = await connectTrackerService();
  });

  beforeEach(async () => {
    world = await seedDayOneWorld();
    context = buildVerbContext(service, ACTORS.IMPLEMENTER);
  });

  describe("saving the current focus", () => {
    /** The focus edit is a human act the log must record once, as Sandro, touching nothing but the workspace and the log. */
    it("stores the focus and logs exactly one focus change as sandro, writing nothing else", async () => {
      const logBefore = await readActivityLog(world.workspaceId);
      const footprintBefore = await readStoreFootprint();

      await saveFocus(world.workspaceId, FOCUS_INPUT.TEXT);
      const workspace = await readWorkspaceRow(world.workspaceId);
      const written = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );
      const changed = changedTablesBetween(footprintBefore, await readStoreFootprint());

      expect(workspace.currentFocus).toBe(FOCUS_INPUT.TEXT);
      expect(written).toHaveLength(1);
      expect(written[0]).toMatchObject({
        kind_code: HEADER_ACTIVITY_KIND.FOCUS_CHANGE,
        actor: ACTORS.SANDRO,
        createdBy: ACTORS.SANDRO,
      });
      expect(changed).toEqual([STORE_TABLES.ENTITY.Activity, STORE_TABLES.ENTITY.Workspace]);
    });

    /** Clearing the focus is legal, and a clear is still a change the log must carry. */
    it.each(CLEARING_FOCUS_VALUES)("clears the focus when sent %p and still logs the change", async value => {
      await saveFocus(world.workspaceId, FOCUS_INPUT.TEXT);
      const logBefore = await readActivityLog(world.workspaceId);

      await saveFocus(world.workspaceId, value);
      const workspace = await readWorkspaceRow(world.workspaceId);
      const written = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );

      expect(workspace.currentFocus).toBeNull();
      expect(written).toHaveLength(1);
      expect(written[0]).toMatchObject({
        kind_code: HEADER_ACTIVITY_KIND.FOCUS_CHANGE,
        actor: ACTORS.SANDRO,
      });
    });
    /** The log records changes, so a resend that leaves the focus as it is must not add a focus change to it. */
    it.each(UNCHANGED_FOCUS_RESENDS)("logs nothing when the focus %p is resent as %p", async (stored, resent) => {
      await saveFocus(world.workspaceId, stored);
      const logBefore = await readActivityLog(world.workspaceId);
      const workspaceBefore = await readWorkspaceRow(world.workspaceId);

      const outcome = await saveFocus(world.workspaceId, resent);
      const written = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );

      expect(outcome.status).toBeLessThan(300);
      expect(written).toEqual([]);
      expect(await readWorkspaceRow(world.workspaceId)).toEqual(workspaceBefore);
    });

    /** A focus for a workspace that does not exist names nothing to change; it must be a 404 that writes nothing, not a store error. */
    it("refuses a focus on an unknown workspace as not found and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await saveFocusExpectingRejection(UNKNOWN_TARGET_ID, FOCUS_INPUT.TEXT);

      expect(rejected.status).toBe(FORM_STATUS.NOT_FOUND);
      expect(rejected.code).toBe(FRM_KEY.WORKSPACE_NOT_FOUND);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });
  });

  describe("adding a narrative entry", () => {
    /** Each human narrative kind must land as one entry by Sandro carrying its text, and the entry is all the form writes. */
    it.each(NARRATIVE_KINDS)("logs one %s entry with its text as sandro and writes nothing else", async kind => {
      const logBefore = await readActivityLog(world.workspaceId);
      const footprintBefore = await readStoreFootprint();

      await addNarrativeEntry(world.workspaceId, kind, NARRATIVE_INPUT.TEXT);
      const written = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );
      const changed = changedTablesBetween(footprintBefore, await readStoreFootprint());

      expect(written).toHaveLength(1);
      expect(written[0]).toMatchObject({
        kind_code: kind,
        actor: ACTORS.SANDRO,
        createdBy: ACTORS.SANDRO,
      });
      expect(written[0].payload).toContain(NARRATIVE_INPUT.TEXT);
      expect(changed).toEqual([STORE_TABLES.ENTITY.Activity]);
    });

    /** Migration is a legal kind on the log, so only the form's own partition can stop a person forging a cutover entry. */
    it("refuses a migration entry under its own key, naming the three kinds it accepts, and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await addNarrativeEntryExpectingRejection(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.MIGRATION,
        NARRATIVE_INPUT.TEXT,
      );
      const footprintAfter = await readStoreFootprint();

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(FRM_KEY.KIND_NOT_PERMITTED);
      expect(Object.values(WRONG_KIND_KEYS)).not.toContain(rejected.code);
      for (const accepted of NARRATIVE_KINDS) expect(rejected.message).toContain(accepted);
      expect(footprintAfter).toEqual(footprintBefore);
    });

    /** A kind a verb emits, or one the form writes on its own path, must never enter through the narrative door. */
    it.each(NON_NARRATIVE_KINDS)("refuses a %s entry and writes nothing", async kind => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await addNarrativeEntryExpectingRejection(
        world.workspaceId,
        kind,
        NARRATIVE_INPUT.TEXT,
      );
      const footprintAfter = await readStoreFootprint();

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(FRM_KEY.KIND_NOT_PERMITTED);
      expect(footprintAfter).toEqual(footprintBefore);
    });

    /** An empty entry says nothing, and a refused write must leave no trace, not even a record of the attempt. */
    it.each(EMPTY_NARRATIVE_TEXTS)("refuses text %p as required and writes nothing", async text => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await addNarrativeEntryExpectingRejection(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.CHECKPOINT,
        text,
      );
      const footprintAfter = await readStoreFootprint();

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(FRM_KEY.MANDATORY);
      expect(footprintAfter).toEqual(footprintBefore);
    });
    /** An entry against a workspace that does not exist must be a 404 that writes nothing, not an orphaned log row. */
    it("refuses an entry on an unknown workspace as not found and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await addNarrativeEntryExpectingRejection(
        UNKNOWN_TARGET_ID,
        NARRATIVE_KINDS[0],
        NARRATIVE_INPUT.TEXT,
      );

      expect(rejected.status).toBe(FORM_STATUS.NOT_FOUND);
      expect(rejected.code).toBe(FRM_KEY.WORKSPACE_NOT_FOUND);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });
  });

  describe("completing a sprint", () => {
    /** The git facts are mandatory at Complete, while open work only warns, and the one completion is logged once as Sandro. */
    it("refuses a completion without its merge commit, then completes with a warning naming the open story", async () => {
      const sprintBefore = await readInitiativeRow(world.activeSprintId);
      const logBefore = await readActivityLog(world.workspaceId);

      const refused = await completeInitiativeExpectingRejection(
        world.activeSprintId,
        PARTIAL_COMPLETION_FACTS.WITHOUT_MERGE_COMMIT,
      );
      const sprintAfterRefusal = await readInitiativeRow(world.activeSprintId);
      const completed = await completeInitiative(world.activeSprintId, COMPLETION_FACTS);
      const sprint = await readInitiativeRow(world.activeSprintId);
      const written = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );

      expect(refused.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(refused.code).toBe(FRM_KEY.MERGE_COMMIT_REQUIRED);
    expect(refused.target).toBe(COMPLETION_TARGET.MERGE_COMMIT);
      expect(sprintAfterRefusal).toEqual(sprintBefore);
      expect(completed.status).toBe(200);
      expect(completed.value).toEqual([STORY_REFERENCE]);
      expect(completed.warnings.map(warning => warning.code)).toContain(
        FRM_KEY.INCOMPLETE_WORK,
      );
      expect(warningTextOf(completed.warnings)).toContain(STORY_REFERENCE);
      expect(sprint).toMatchObject({
        status_code: INITIATIVE_STATUS.COMPLETE,
        mergeCommit: COMPLETION_FACTS.mergeCommit,
        tag: COMPLETION_FACTS.tag,
      });
      expect(written).toHaveLength(1);
      expect(written[0]).toMatchObject({
        kind_code: HEADER_ACTIVITY_KIND.INITIATIVE_STATUS,
        actor: ACTORS.SANDRO,
        createdBy: ACTORS.SANDRO,
      });
    });

    /** Completing a sprint that does not exist must be a 404 that writes nothing, not a handler failure. */
    it("refuses completing an unknown sprint as not found and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await completeInitiativeExpectingRejection(UNKNOWN_TARGET_ID, COMPLETION_FACTS);

      expect(rejected.status).toBe(FORM_STATUS.NOT_FOUND);
      expect(rejected.code).toBe(FRM_KEY.INITIATIVE_NOT_FOUND);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** Each git fact is mandatory on its own, and a refused completion must leave the sprint and the log untouched. */
    it.each(REFUSED_COMPLETIONS)("refuses %j under %s on %s and writes nothing", async (facts, key, target) => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await completeInitiativeExpectingRejection(world.activeSprintId, facts);
      const footprintAfter = await readStoreFootprint();

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(key);
      expect(rejected.target).toBe(target);
      expect(footprintAfter).toEqual(footprintBefore);
    });

    /** With both git facts blank the dialog must mark both fields, so each refusal carries its own key and field. */
    it("refuses a completion with both facts blank once per field", async () => {
      const rejected = await completeInitiativeExpectingRejection(world.activeSprintId, BOTH_FACTS_BLANK);

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.detailCodes).toEqual([FRM_KEY.MERGE_COMMIT_REQUIRED, FRM_KEY.TAG_REQUIRED]);
      expect(rejected.detailTargets).toEqual([COMPLETION_TARGET.MERGE_COMMIT, COMPLETION_TARGET.TAG]);
    });

    /** Completing is a transition and a log entry, not an edit surface: no story, stage or workspace may move with it. */
    it("writes only the sprint and the log", async () => {
      const footprintBefore = await readStoreFootprint();

      await completeInitiative(world.activeSprintId, COMPLETION_FACTS);
      const changed = changedTablesBetween(footprintBefore, await readStoreFootprint());

      expect(changed).toEqual([STORE_TABLES.ENTITY.Activity, STORE_TABLES.ENTITY.Initiative]);
    });

    /** The warning exists so no open story is left behind unsaid, so it must name every one of them and nothing finished. */
    it("returns and warns about every story still holding open work", async () => {
      await seedExtraStory(world.activeSprintId, SECOND_OPEN_STORY);

      const completed = await completeInitiative(world.activeSprintId, COMPLETION_FACTS);
      const warned = warningTextOf(completed.warnings);

      expect([...(completed.value as string[])].sort()).toEqual(
        [STORY_REFERENCE, SECOND_OPEN_STORY_REFERENCE].sort(),
      );
      expect(completed.warnings.length).toBeGreaterThan(0);
      for (const warning of completed.warnings) {
        expect(warning.code).toBe(FRM_KEY.INCOMPLETE_WORK);
      }
      expect(warned).toContain(STORY_REFERENCE);
      expect(warned).toContain(SECOND_OPEN_STORY_REFERENCE);
    });

    /** A warning that fires with no open work would teach Sandro to ignore it. */
    it("completes without a warning when every story's stages are closed", async () => {
      await setChainStates(world.backlogMilestoneId, WHOLE_CHAIN_COMPLETE);

      const completed = await completeInitiative(world.activeSprintId, COMPLETION_FACTS);
      const sprint = await readInitiativeRow(world.activeSprintId);

      expect(completed.value).toEqual([]);
      expect(completed.warnings.map(warning => warning.code)).not.toContain(
        FRM_KEY.INCOMPLETE_WORK,
      );
      expect(sprint.status_code).toBe(INITIATIVE_STATUS.COMPLETE);
    });

    /** Nothing un-completes or re-completes a sprint, so its recorded git facts must survive a second completion. */
    it("refuses to complete a sprint already Complete and keeps its recorded facts", async () => {
      const completedSprintId = world.sprintIds[SPRINT.W1_S1];
      const sprintBefore = await readInitiativeRow(completedSprintId);
      const footprintBefore = await readStoreFootprint();

      const rejected = await completeInitiativeExpectingRejection(
        completedSprintId,
        COMPLETION_FACTS,
      );
      const sprintAfter = await readInitiativeRow(completedSprintId);
      const footprintAfter = await readStoreFootprint();

      expect(rejected.status).toBe(FORM_STATUS.CONFLICT);
      expect(rejected.code).toBe(FRM_KEY.ALREADY_COMPLETE);
      expect(sprintAfter).toEqual(sprintBefore);
      expect(footprintAfter).toEqual(footprintBefore);
    });

    /** A Complete sprint is refused whole, so blank facts must not turn the 409 into field errors aimed at inputs that cannot matter. */
    it("refuses a Complete sprint with blank facts as the conflict alone", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await completeInitiativeExpectingRejection(
        world.sprintIds[SPRINT.W1_S1],
        BOTH_FACTS_BLANK,
      );
      const footprintAfter = await readStoreFootprint();

      expect(rejected.status).toBe(FORM_STATUS.CONFLICT);
      expect(rejected.code).toBe(FRM_KEY.ALREADY_COMPLETE);
      expect(rejected.detailCodes).toEqual([FRM_KEY.ALREADY_COMPLETE]);
      expect(footprintAfter).toEqual(footprintBefore);
    });
  });

  describe("a Complete sprint's stories", () => {
    /** Complete records a git fact, not a lock: the next action must still find work left in a completed sprint. */
    it("still starts a stage and still answers it as the next action", async () => {
      await completeInitiative(world.activeSprintId, COMPLETION_FACTS);

      const started = await startStage.run(context, {
        story: STORY_REFERENCE,
        stage: STAGE.BUILD,
      });
      const answered = expectSuccess(await nextAction.run(context, {}));

      expect(started.ok).toBe(true);
      expect(nextActionOf(answered)).toMatchObject({
        story: STORY_REFERENCE,
        stepCode: STAGE.BUILD,
      });
    });

    /** No verb may consult sprint status, so every stage verb must still answer on a completed sprint's story. */
    it("still closes a step, closes the stage and reopens it", async () => {
      await completeInitiative(world.activeSprintId, COMPLETION_FACTS);
      expectSuccess(
        await startStage.run(context, { story: STORY_REFERENCE, stage: STAGE.BUILD }),
      );

      const stepClosed = await completeSubtask.run(context, {
        story: STORY_REFERENCE,
        stage: STAGE.BUILD,
        subtask: FIRST_STEP,
      });
      const stageClosed = await completeStage.run(context, {
        story: STORY_REFERENCE,
        stage: STAGE.BUILD,
      });
      const reopened = await reopenStage.run(context, {
        story: STORY_REFERENCE,
        stage: STAGE.BUILD,
        reason: REOPEN_REASON,
      });

      expect(stepClosed.ok).toBe(true);
      expect(stageClosed.ok).toBe(true);
      expect(reopened.ok).toBe(true);
    });
  });
});
