import type cds from "@sap/cds";

import {
  EXPECTED_TEST_RUN,
  SPRINT,
} from "../../migration/data/financialPlannerSnapshot.js";
import { ACTORS, STORY_REFERENCE } from "../../../shared/data/world.js";
import {
  COMPLETION_FACTS,
  FOCUS_INPUT,
  HEADER_ACTIVITY_KIND,
  HEALTH,
  HEALTH_SIGNAL,
  INITIATIVE_STATUS,
  REASON_TARGET_KIND,
} from "../../../shared/data/workspaceHeader.js";
import {
  seedSecondWorkspace,
  setChainStates,
  setInitiativeStatus,
} from "../../../shared/support/seedWorld.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import {
  FOCUS_HISTORY,
  HISTORY_TARGET,
  OTHER_WORKSPACE_RUN,
  PLANNED_SPRINT_NAME,
  STALE_RUN_EXECUTED_AT,
} from "../data/headerSections.js";
import { WHOLE_CHAIN_COMPLETE } from "../data/chainStates.js";
import {
  SECOND_OPEN_STORY,
  SECOND_OPEN_STORY_REFERENCE,
} from "../data/workspaceHeaderForm.js";
import {
  FAILING_RUN_METRICS,
  LIVE_RUN_EXECUTED_AT,
  LOW_COVERAGE_RUN_METRICS,
} from "../data/workspaceHealth.js";
import {
  driveToTestQualityStarted,
  planNextSprint,
  recordLiveRun,
  recordRunExecutedAt,
} from "../support/arrangeLiveRun.js";
import { completeInitiative, saveFocus } from "../support/headerActions.js";
import {
  currentInitiativeOf,
  gateTileOf,
  readActivitiesOfKind,
  reasonSignalsOf,
  secondOf,
  seedActivityAt,
  seedUnlinkedRun,
  unresolvedReasonTargetsOf,
} from "../support/headerSections.js";
import {
  milestoneOf,
  readWorkspaceHeader,
  reasonKeysOf,
} from "../support/readWorkspaceHeader.js";
import {
  seedDayOneWorld,
  seedHierarchyOnlyWorld,
  type DayOneWorld,
} from "../support/seedDayOneWorld.js";
import { seedExtraStory } from "../support/seedExtraStory.js";

describe("the workspace header's sections", () => {
  let service: cds.Service;

  beforeAll(async () => {
    await trackerServer;
    service = await connectTrackerService();
  });

  describe("on the day the migration lands", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
    });

    /** The header names the sprint in flight; without it the page cannot say what is being worked on. */
    it("names the Active sprint as the current one, with its status", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(currentInitiativeOf(view)).toEqual({
        id: world.activeSprintId,
        name: SPRINT.W1_S3,
        status: INITIATIVE_STATUS.ACTIVE,
      });
    });

    /** Cutover leaves no focus, and a null change date is what lets the page draw an empty state instead of a blank. */
    it("carries no focus and no focus change date", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view).toHaveProperty("currentFocus", null);
      expect(view).toHaveProperty("currentFocusChangedAt", null);
    });

    /** The tile must show the checkpoint run by when it executed and for which sprint, or a stale run reads as today's. */
    it("shows the checkpoint run, labelled with its sprint and its execution date, not its load date", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(gateTileOf(view)).toEqual({
        total: EXPECTED_TEST_RUN.total,
        passed: EXPECTED_TEST_RUN.passed,
        failed: EXPECTED_TEST_RUN.failed,
        linesPct: EXPECTED_TEST_RUN.linesPct,
        branchesPct: EXPECTED_TEST_RUN.branchesPct,
        executedOn: EXPECTED_TEST_RUN.executedOn,
        initiativeName: SPRINT.W1_S2,
      });
    });

    /** A run with no stage link can never be live, so the tile showing it must not leak into health. */
    it("reads the workspace as needing attention with no gate evidence in the reason", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(reasonSignalsOf(view)).not.toContain(HEALTH_SIGNAL.GATE_FAILED);
    });

    /** A reason the reader cannot trace to a sprint by name is a reason nobody can act on. */
    it("names a sprint of this workspace in every reason item", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(reasonKeysOf(view)).not.toHaveLength(0);
      expect(unresolvedReasonTargetsOf(view)).toEqual([]);
    });

    /** The completion dialog warns from this list alone; without the open story in it Sandro closes a sprint over open work unwarned. */
    it("lists the backlog story as the current sprint's incomplete work", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.currentInitiativeIncompleteStories).toEqual([STORY_REFERENCE]);
    });
  });

  describe("with every stage of the backlog story closed", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await setChainStates(world.backlogMilestoneId, WHOLE_CHAIN_COMPLETE);
    });

    /** A finished story is not open work, so the warning must fall silent rather than nag about done work. */
    it("lists no incomplete work for the current sprint", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.currentInitiativeIncompleteStories).toEqual([]);
    });
  });

  describe("with a second open story in the current sprint", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await seedExtraStory(world.activeSprintId, SECOND_OPEN_STORY);
    });

    /** Every open story has to be named, or the warning undercounts the work a completion would abandon. */
    it("lists every open story of the current sprint", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect([...(view.currentInitiativeIncompleteStories ?? [])].sort()).toEqual(
        [STORY_REFERENCE, SECOND_OPEN_STORY_REFERENCE].sort(),
      );
    });
  });

  describe("once the only Active sprint is completed", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await completeInitiative(world.activeSprintId, COMPLETION_FACTS);
    });

    /** With no Active sprint the Status section is empty and Complete is off; showing a closed sprint would invite completing it again. */
    it("names no current sprint and lists no incomplete work", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(currentInitiativeOf(view)).toEqual({
        id: null,
        name: null,
        status: null,
      });
      expect(view.currentInitiativeIncompleteStories).toEqual([]);
    });
  });

  describe("with the next sprint planned before the current one closes", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await planNextSprint(service);
    });

    /** Two Active sprints are a legal state; the current one is the later, or the header lags a whole sprint behind. */
    it("names the Active sprint at the highest position as the current one", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(currentInitiativeOf(view)).toMatchObject({
        name: PLANNED_SPRINT_NAME,
        status: INITIATIVE_STATUS.ACTIVE,
      });
    });
  });

  describe("with a Complete sprint above the Active one", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      const plannedId = await planNextSprint(service);
      await setInitiativeStatus(plannedId, INITIATIVE_STATUS.COMPLETE);
    });

    /** Position alone is not enough: a closed sprint is never the one being worked on. */
    it("names the Active sprint, not the higher Complete one", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(currentInitiativeOf(view)).toEqual({
        id: world.activeSprintId,
        name: SPRINT.W1_S3,
        status: INITIATIVE_STATUS.ACTIVE,
      });
    });
  });

  describe("the focus change date", () => {
    let world: DayOneWorld;

    beforeEach(async () => {
      world = await seedDayOneWorld();
    });

    /** The section dates the focus by its latest change; the first change would date it to a focus long replaced. */
    it("is the date of the most recent focus change", async () => {
      await seedActivityAt(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.FOCUS_CHANGE,
        FOCUS_HISTORY.EARLIER_FOCUS_CHANGE,
        HISTORY_TARGET.WORKSPACE,
      );
      await seedActivityAt(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.FOCUS_CHANGE,
        FOCUS_HISTORY.LATER_FOCUS_CHANGE,
        HISTORY_TARGET.WORKSPACE,
      );

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(secondOf(view.currentFocusChangedAt)).toBe(
        secondOf(FOCUS_HISTORY.LATER_FOCUS_CHANGE),
      );
    });

    /** Only a focus change dates the focus; any newer log entry, or another workspace's change, would misdate it. */
    it("ignores newer entries of other kinds and other workspaces' focus changes", async () => {
      const otherWorkspaceId = await seedSecondWorkspace();
      await seedActivityAt(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.FOCUS_CHANGE,
        FOCUS_HISTORY.LATER_FOCUS_CHANGE,
        HISTORY_TARGET.WORKSPACE,
      );
      await seedActivityAt(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.STATUS_UPDATE,
        FOCUS_HISTORY.NEWER_STATUS_UPDATE,
        HISTORY_TARGET.WORKSPACE,
      );
      await seedActivityAt(
        otherWorkspaceId,
        HEADER_ACTIVITY_KIND.FOCUS_CHANGE,
        FOCUS_HISTORY.OTHER_WORKSPACE_FOCUS_CHANGE,
        HISTORY_TARGET.OTHER_WORKSPACE,
      );

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(secondOf(view.currentFocusChangedAt)).toBe(
        secondOf(FOCUS_HISTORY.LATER_FOCUS_CHANGE),
      );
    });

    /** Saving the focus must show the new text with its change date, logged once as Sandro, or the audit trail and the page disagree. */
    it("carries the saved text and its change date after a save, logged once as Sandro", async () => {
      await saveFocus(world.workspaceId, FOCUS_INPUT.TEXT);

      const view = await readWorkspaceHeader(world.workspaceId);
      const focusChanges = await readActivitiesOfKind(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.FOCUS_CHANGE,
      );

      expect(view.currentFocus).toBe(FOCUS_INPUT.TEXT);
      expect(focusChanges).toEqual([
        expect.objectContaining({
          kind: HEADER_ACTIVITY_KIND.FOCUS_CHANGE,
          actor: ACTORS.SANDRO,
        }),
      ]);
      expect(secondOf(view.currentFocusChangedAt)).toBe(
        secondOf(focusChanges[0].occurredAt),
      );
    });
  });

  describe("once a live run with failures is recorded", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await driveToTestQualityStarted(service);
      await recordLiveRun(service, FAILING_RUN_METRICS);
    });

    /** A stage-linked run reaches the workspace through its story and sprint; missing that path freezes the tile on the checkpoint. */
    it("shows the live run, labelled with the sprint it describes", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(gateTileOf(view)).toEqual({
        total: FAILING_RUN_METRICS.total,
        passed: FAILING_RUN_METRICS.passed,
        failed: FAILING_RUN_METRICS.failed,
        linesPct: FAILING_RUN_METRICS.linesPct,
        branchesPct: FAILING_RUN_METRICS.branchesPct,
        executedOn: LIVE_RUN_EXECUTED_AT.slice(0, 10),
        initiativeName: SPRINT.W1_S3,
      });
      expect(secondOf(view.gateExecutedAt)).toBe(
        secondOf(LIVE_RUN_EXECUTED_AT),
      );
    });

    /** A live failing run is the one gate signal health reads, so the story and the workspace both struggle. */
    it("reads the story and the workspace as struggling", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(milestoneOf(view, STORY_REFERENCE).health).toBe(HEALTH.STRUGGLING);
      expect(view.health).toBe(HEALTH.STRUGGLING);
    });

    /** A story's reason must name it as `{slug}/{storyId}`, the one address every caller resolves. */
    it("names the story by its qualified reference in the reason", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.healthReasons).toContainEqual(
        expect.objectContaining({
          targetKind: REASON_TARGET_KIND.MILESTONE,
          target: STORY_REFERENCE,
        }),
      );
      expect(unresolvedReasonTargetsOf(view)).toEqual([]);
    });
  });

  describe("once a live run with no failures and poor coverage is recorded", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await driveToTestQualityStarted(service);
      await recordLiveRun(service, LOW_COVERAGE_RUN_METRICS);
    });

    /** The tile is where coverage is read, so it shows the poor figures as recorded. */
    it("shows the run's coverage figures", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(gateTileOf(view)).toEqual({
        total: LOW_COVERAGE_RUN_METRICS.total,
        passed: LOW_COVERAGE_RUN_METRICS.passed,
        failed: LOW_COVERAGE_RUN_METRICS.failed,
        linesPct: LOW_COVERAGE_RUN_METRICS.linesPct,
        branchesPct: LOW_COVERAGE_RUN_METRICS.branchesPct,
        executedOn: LIVE_RUN_EXECUTED_AT.slice(0, 10),
        initiativeName: SPRINT.W1_S3,
      });
    });

    /** Coverage never moves health: the band rests on the open defects alone, with no gate item. */
    it("reads the workspace as needing attention on the open defects alone", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(reasonSignalsOf(view)).toEqual([
        HEALTH_SIGNAL.CHILD_BAND,
        HEALTH_SIGNAL.OPEN_DEFECT,
      ]);
    });
  });

  describe("with a run recorded after the checkpoint but executed before it", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await driveToTestQualityStarted(service);
      await recordRunExecutedAt(
        service,
        FAILING_RUN_METRICS,
        STALE_RUN_EXECUTED_AT,
      );
    });

    /** The tile picks by execution, not by insert; the newest row would show a run older than the one it hides. */
    it("still shows the checkpoint run", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(gateTileOf(view)).toMatchObject({
        total: EXPECTED_TEST_RUN.total,
        failed: EXPECTED_TEST_RUN.failed,
        executedOn: EXPECTED_TEST_RUN.executedOn,
        initiativeName: SPRINT.W1_S2,
      });
    });
  });

  describe("with a newer run in another workspace", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await seedUnlinkedRun(await seedSecondWorkspace(), OTHER_WORKSPACE_RUN);
    });

    /** The tile is this workspace's gate; another workspace's run would report someone else's build. */
    it("still shows this workspace's checkpoint run", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(gateTileOf(view)).toMatchObject({
        total: EXPECTED_TEST_RUN.total,
        failed: EXPECTED_TEST_RUN.failed,
        executedOn: EXPECTED_TEST_RUN.executedOn,
        initiativeName: SPRINT.W1_S2,
      });
    });
  });

  describe("before the registers are seeded", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedHierarchyOnlyWorld();
    });

    /** No run means the empty state; a zeroed tile would read as a run that executed nothing. */
    it("carries an empty gate tile, not a zeroed one", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(gateTileOf(view)).toEqual({
        total: null,
        passed: null,
        failed: null,
        linesPct: null,
        branchesPct: null,
        executedOn: null,
        initiativeName: null,
      });
    });
  });
});
