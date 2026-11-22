import type cds from "@sap/cds";

import { SPRINT } from "../../migration/data/financialPlannerSnapshot.js";
import {
  DEFECT_INPUT,
  DEFECT_RESOLUTION,
  SPRINT_PLAN,
  STORY_REFERENCE,
} from "../../../shared/data/world.js";
import {
  HEALTH,
  HEALTH_SIGNAL,
  STALL,
} from "../../../shared/data/workspaceHeader.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import { FULL_CHAIN_SCRIPT } from "../data/chainScripts.js";
import { STAGE } from "../data/chainStates.js";
import {
  AFTER_TEST_QUALITY_SCRIPT,
  CLOSED_DEFECTS_ON_INGESTION_SPRINT,
  DAY_ONE_INITIATIVE_BANDS,
  DAY_ONE_MILESTONE_BANDS,
  DAY_ONE_REASON_KEYS,
  HIERARCHY_ONLY_INITIATIVE_BANDS,
  PLANNED_STORY_REFERENCE,
  SEEDED_OPEN_LOG_IDS,
} from "../data/healthArrangements.js";
import {
  BUILD_STARTED_SCRIPT,
  CRITICAL_DEFECT_INPUT,
  FAILING_RUN_METRICS,
  INITIATIVE_HEALTH_EXPAND,
  LOW_COVERAGE_RUN_METRICS,
  MILESTONE_HEALTH_SELECT,
  PASSING_RUN_METRICS,
  RERUN_EXECUTED_AT,
} from "../data/workspaceHealth.js";
import { PATHS } from "../data/writePayloads.js";
import {
  advanceClockByDays,
  countDefectsOnSprint,
  holdClock,
  lineAfter,
  logStoryDefect,
  readVerbHeader,
  recordBareRun,
  releaseClock,
  resolveStoryDefect,
  seededLogIdsNamedBy,
} from "../support/arrangeHealthSignals.js";
import {
  driveToTestQualityStarted,
  planNextSprint,
  recordLiveRun,
  recordRunExecutedAt,
} from "../support/arrangeLiveRun.js";
import { driveChainScript } from "../support/driveChain.js";
import { readCollection, readEntity } from "../support/odataHarness.js";
import {
  initiativeBandsOf,
  milestoneBandsOf,
  milestoneOf,
  readWorkspaceHeader,
  reasonDetailsOf,
  reasonKeysOf,
} from "../support/readWorkspaceHeader.js";
import {
  seedDayOneWorld,
  seedHierarchyOnlyWorld,
  type DayOneWorld,
} from "../support/seedDayOneWorld.js";
import { readStoreFootprint } from "../support/storeFootprint.js";

describe("workspace health on the migrated store", () => {
  let service: cds.Service;
  let world: DayOneWorld;

  beforeAll(async () => {
    await trackerServer;
    service = await connectTrackerService();
  });

  beforeEach(async () => {
    world = await seedDayOneWorld();
  });

  afterEach(() => {
    releaseClock();
  });

  describe("on the day the migration leaves", () => {
    /** The seven open spec gaps are the only adverse signal cutover carries, so they alone set the workspace's band and walk. */
    it("reads the workspace NeedsAttention through the Active sprint's seven open defects", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(reasonKeysOf(view)).toEqual(DAY_ONE_REASON_KEYS);
    });

    /** One line per Open defect, worst first, and each recognisable as its log row, or the walk cannot be followed to a defect. */
    it("names each seeded open defect once, the five Medium ahead of the two Low", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      const named = seededLogIdsNamedBy(
        reasonDetailsOf(view, HEALTH_SIGNAL.OPEN_DEFECT),
      );

      expect([...named.slice(0, 5)].sort()).toEqual(SEEDED_OPEN_LOG_IDS.MEDIUM);
      expect([...named.slice(5)].sort()).toEqual(SEEDED_OPEN_LOG_IDS.LOW);
    });

    /** Only a sprint with Open defects degrades; finished sprints and the untouched backlog story, which has nothing running, stay Healthy. */
    it("bands every sprint and every story from its own signals", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(initiativeBandsOf(view)).toEqual(DAY_ONE_INITIATIVE_BANDS);
      expect(milestoneBandsOf(view)).toEqual(DAY_ONE_MILESTONE_BANDS);
    });

    /** Closed defects are history; a sprint whose every defect is fixed must not appear in the walk at all. */
    it("leaves the ingestion sprint out of the walk despite the Closed defects against it", async () => {
      const ingestionSprintId = world.sprintIds[SPRINT.W1_S2];

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(await countDefectsOnSprint(ingestionSprintId)).toBe(
        CLOSED_DEFECTS_ON_INGESTION_SPRINT,
      );
      expect(initiativeBandsOf(view)[SPRINT.W1_S2]).toBe(HEALTH.HEALTHY);
      expect(reasonKeysOf(view).map(key => key.target)).not.toContain(
        SPRINT.W1_S2,
      );
    });

    /** The header shows a one-line count rather than seven rows, so the summary must carry the total and the split by severity. */
    it("summarises the open defects as a count per severity on the sprint holding them", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.healthSummary).toMatch(/\b7\b/);
      expect(view.healthSummary).toContain("W1-S3");
      expect(view.healthSummary).toContain("5 Medium");
      expect(view.healthSummary).toContain("2 Low");
    });

    /** Health is derived on read and never stored, so reading it, however often, writes nothing and logs nothing. */
    it("writes no row and logs no activity when health is read", async () => {
      const before = await readStoreFootprint();

      await readWorkspaceHeader(world.workspaceId);
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(await readStoreFootprint()).toEqual(before);
    });

    /** The verb and the page answer from one engine, so the agent and Sandro can never see different bands or reasons. */
    it("answers the same band and reason walk through the project_view verb as through the OData read", async () => {
      const view = await readWorkspaceHeader(world.workspaceId);

      const verb = await readVerbHeader(service);

      expect(view.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(verb.health).toBe(view.health);
      expect(verb.healthReasons.length).toBeGreaterThan(0);
      expect(verb.healthReasons).toEqual(view.healthReasons);
    });
  });

  describe("defect signals", () => {
    /** A High defect on a story is Struggling, and the walk must lead from the sprint to that story to the defect itself. */
    it("turns Struggling on a High defect and back to the seeded defects once it is resolved", async () => {
      const defectId = await logStoryDefect(
        service,
        STORY_REFERENCE,
        DEFECT_INPUT,
      );
      const struggling = await readWorkspaceHeader(world.workspaceId);

      await resolveStoryDefect(service, defectId, DEFECT_RESOLUTION);
      const recovered = await readWorkspaceHeader(world.workspaceId);

      expect(struggling.health).toBe(HEALTH.STRUGGLING);
      expect(reasonKeysOf(struggling)).toEqual([
        {
          depth: 0,
          signal: HEALTH_SIGNAL.CHILD_BAND,
          band: HEALTH.STRUGGLING,
          target: SPRINT.W1_S3,
        },
        {
          depth: 1,
          signal: HEALTH_SIGNAL.CHILD_BAND,
          band: HEALTH.STRUGGLING,
          target: STORY_REFERENCE,
        },
        {
          depth: 2,
          signal: HEALTH_SIGNAL.OPEN_DEFECT,
          band: HEALTH.STRUGGLING,
          target: STORY_REFERENCE,
        },
      ]);
      expect(reasonDetailsOf(struggling, HEALTH_SIGNAL.OPEN_DEFECT)).toEqual([
        expect.stringContaining(DEFECT_INPUT.title),
      ]);
      expect(recovered.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(reasonKeysOf(recovered)).toEqual(DAY_ONE_REASON_KEYS);
    });

    /** A sprint list and a story read carry the band too, or a direct read shows a Struggling story as blank. */
    it("fills the band on a direct sprint read, its expanded stories and a story read by key", async () => {
      await logStoryDefect(service, STORY_REFERENCE, DEFECT_INPUT);

      const sprints = await readCollection(
        `${PATHS.INITIATIVES}${INITIATIVE_HEALTH_EXPAND}`,
      );
      const story = await readEntity(
        `${PATHS.MILESTONES}(${world.backlogMilestoneId})${MILESTONE_HEALTH_SELECT}`,
      );
      const activeSprint = sprints.find(row => row.ID === world.activeSprintId);
      const expandedStory = (
        activeSprint?.milestones as { ID: string; health: string }[] | undefined
      )?.find(row => row.ID === world.backlogMilestoneId);

      expect(activeSprint?.health).toBe(HEALTH.STRUGGLING);
      expect(expandedStory?.health).toBe(HEALTH.STRUGGLING);
      expect(story.health).toBe(HEALTH.STRUGGLING);
    });

    /** Worst child wins across sprints: a Critical in the new sprint outranks the old sprint's Mediums, through three links. */
    it("rolls a Critical defect on a planned story up through its sprint to the workspace", async () => {
      await planNextSprint(service);
      await logStoryDefect(
        service,
        PLANNED_STORY_REFERENCE,
        CRITICAL_DEFECT_INPUT,
      );

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(milestoneOf(view, PLANNED_STORY_REFERENCE).health).toBe(
        HEALTH.STRUGGLING,
      );
      expect(initiativeBandsOf(view)[SPRINT_PLAN.name]).toBe(HEALTH.STRUGGLING);
      expect(initiativeBandsOf(view)[SPRINT.W1_S3]).toBe(
        HEALTH.NEEDS_ATTENTION,
      );
      expect(view.health).toBe(HEALTH.STRUGGLING);
      expect(reasonKeysOf(view)).toEqual([
        {
          depth: 0,
          signal: HEALTH_SIGNAL.CHILD_BAND,
          band: HEALTH.STRUGGLING,
          target: SPRINT_PLAN.name,
        },
        {
          depth: 1,
          signal: HEALTH_SIGNAL.CHILD_BAND,
          band: HEALTH.STRUGGLING,
          target: PLANNED_STORY_REFERENCE,
        },
        {
          depth: 2,
          signal: HEALTH_SIGNAL.OPEN_DEFECT,
          band: HEALTH.STRUGGLING,
          target: PLANNED_STORY_REFERENCE,
        },
      ]);
    });
  });

  describe("residual optional work", () => {
    /** A finished story with only its Recommended step open is Healthy, and the answer cannot change because the story now derives Done. */
    it("keeps a story Healthy and the walk unchanged once every blocking stage is closed", async () => {
      const backlog = await readWorkspaceHeader(world.workspaceId);

      await driveChainScript(service, STORY_REFERENCE, FULL_CHAIN_SCRIPT);
      const done = await readWorkspaceHeader(world.workspaceId);

      expect(milestoneOf(done, STORY_REFERENCE).health).toBe(HEALTH.HEALTHY);
      expect(done.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(done.healthReasons).toEqual(backlog.healthReasons);
      expect(reasonKeysOf(done).map(key => key.target)).not.toContain(
        STORY_REFERENCE,
      );
    });
  });

  describe("the stall signal", () => {
    /** Stalling is a function of time alone, so moving the clock past seven days must degrade health with no row written. */
    it("flags a stage started and left alone for eight days, and writes nothing to do it", async () => {
      await driveChainScript(service, STORY_REFERENCE, BUILD_STARTED_SCRIPT);
      holdClock();
      const fresh = await readWorkspaceHeader(world.workspaceId);
      const before = await readStoreFootprint();

      advanceClockByDays(STALL.ADVANCE_DAYS);
      const stalled = await readWorkspaceHeader(world.workspaceId);
      const after = await readStoreFootprint();

      expect(reasonKeysOf(fresh)).toEqual(DAY_ONE_REASON_KEYS);
      expect(stalled.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(reasonKeysOf(stalled)).toHaveLength(
        DAY_ONE_REASON_KEYS.length + 2,
      );
      expect(reasonKeysOf(stalled)).toEqual(
        expect.arrayContaining(DAY_ONE_REASON_KEYS),
      );
      expect(
        lineAfter(
          reasonKeysOf(stalled),
          HEALTH_SIGNAL.CHILD_BAND,
          STORY_REFERENCE,
        ),
      ).toEqual({
        depth: 2,
        signal: HEALTH_SIGNAL.STALLED,
        band: HEALTH.NEEDS_ATTENTION,
        target: STORY_REFERENCE,
      });
      expect(reasonDetailsOf(stalled, HEALTH_SIGNAL.STALLED)).toEqual([
        expect.stringContaining(STAGE.BUILD),
      ]);
      expect(reasonDetailsOf(stalled, HEALTH_SIGNAL.STALLED)[0]).toMatch(
        /\b8\b/,
      );
      expect(reasonDetailsOf(stalled, HEALTH_SIGNAL.STALLED)[0]).toMatch(
        /\b7\b/,
      );
      expect(after).toEqual(before);
    });
  });

  describe("the gate signal", () => {
    /** A failing run on a story with blocking work open means the story is broken now, the strongest signal health carries. */
    it("turns the story, its sprint and the workspace Struggling on a live run with failures", async () => {
      await driveToTestQualityStarted(service);
      await recordLiveRun(service, FAILING_RUN_METRICS);

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(milestoneOf(view, STORY_REFERENCE).health).toBe(HEALTH.STRUGGLING);
      expect(view.health).toBe(HEALTH.STRUGGLING);
      expect(reasonKeysOf(view)).toEqual([
        {
          depth: 0,
          signal: HEALTH_SIGNAL.CHILD_BAND,
          band: HEALTH.STRUGGLING,
          target: SPRINT.W1_S3,
        },
        {
          depth: 1,
          signal: HEALTH_SIGNAL.CHILD_BAND,
          band: HEALTH.STRUGGLING,
          target: STORY_REFERENCE,
        },
        {
          depth: 2,
          signal: HEALTH_SIGNAL.GATE_FAILED,
          band: HEALTH.STRUGGLING,
          target: STORY_REFERENCE,
        },
      ]);
    });

    /** A run stops being live once its story's blocking stages are all closed, so an old failure cannot haunt finished work. */
    it("drops the failing run once every blocking stage of its story is closed", async () => {
      await driveToTestQualityStarted(service);
      await recordLiveRun(service, FAILING_RUN_METRICS);

      await driveChainScript(
        service,
        STORY_REFERENCE,
        AFTER_TEST_QUALITY_SCRIPT,
      );
      const view = await readWorkspaceHeader(world.workspaceId);

      expect(milestoneOf(view, STORY_REFERENCE).health).toBe(HEALTH.HEALTHY);
      expect(reasonKeysOf(view)).toEqual(DAY_ONE_REASON_KEYS);
    });

    /** Only the newest run speaks for the gate, so a re-run that passes clears a story an older failure had made Struggling. */
    it("reads the story Healthy once a later run passes over the failing one", async () => {
      await driveToTestQualityStarted(service);
      await recordLiveRun(service, FAILING_RUN_METRICS);
      await recordRunExecutedAt(service, PASSING_RUN_METRICS, RERUN_EXECUTED_AT);

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(milestoneOf(view, STORY_REFERENCE).health).toBe(HEALTH.HEALTHY);
      expect(reasonKeysOf(view)).toEqual(DAY_ONE_REASON_KEYS);
    });

    /** A failure executed after a passing run is the gate breaking now, whatever order the runs were recorded in. */
    it("reads the story Struggling when the later-executed run fails, though recorded first", async () => {
      await driveToTestQualityStarted(service);
      await recordRunExecutedAt(service, FAILING_RUN_METRICS, RERUN_EXECUTED_AT);
      await recordLiveRun(service, PASSING_RUN_METRICS);

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(milestoneOf(view, STORY_REFERENCE).health).toBe(HEALTH.STRUGGLING);
    });

    /** Health reads failures only; this module holds no coverage threshold, so poor coverage must not move any band. */
    it("ignores the coverage of a live run that failed nothing", async () => {
      await driveToTestQualityStarted(service);
      await recordLiveRun(service, LOW_COVERAGE_RUN_METRICS);

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(milestoneOf(view, STORY_REFERENCE).health).toBe(HEALTH.HEALTHY);
      expect(reasonKeysOf(view)).toEqual(DAY_ONE_REASON_KEYS);
    });

    /** A run with no stage link can never be placed on a story, so even a failing one never reaches health. */
    it("ignores a failing run recorded against the workspace with no stage", async () => {
      await recordBareRun(service, FAILING_RUN_METRICS);

      const view = await readWorkspaceHeader(world.workspaceId);

      expect(view.health).toBe(HEALTH.NEEDS_ATTENTION);
      expect(initiativeBandsOf(view)).toEqual(DAY_ONE_INITIATIVE_BANDS);
      expect(reasonKeysOf(view)).toEqual(DAY_ONE_REASON_KEYS);
    });
  });

  describe("a store with no adverse signal", () => {
    /** No signal means Healthy with an empty walk and no summary, never null or an error, so the header always renders a band. */
    it("answers Healthy everywhere on the hierarchy alone", async () => {
      const hierarchyOnly = await seedHierarchyOnlyWorld();

      const view = await readWorkspaceHeader(hierarchyOnly.workspaceId);

      expect(view.health).toBe(HEALTH.HEALTHY);
      expect(view.healthReasons).toEqual([]);
      expect(view.healthSummary).toBeNull();
      expect(initiativeBandsOf(view)).toEqual(HIERARCHY_ONLY_INITIATIVE_BANDS);
      expect(milestoneBandsOf(view)).toEqual(DAY_ONE_MILESTONE_BANDS);
    });
  });
});
