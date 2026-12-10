import type cds from "@sap/cds";

import { CompleteStageVerb } from "../../../../mcp/verbs/completeStage.js";
import { LogDefectVerb } from "../../../../mcp/verbs/logDefect.js";
import { RecordDecisionVerb } from "../../../../mcp/verbs/recordDecision.js";
import {
  ACTIVITY_KIND,
  EXPECTED_DECISIONS,
  SPRINT,
} from "../../migration/data/financialPlannerSnapshot.js";
import {
  NEXT_SPRINT,
  NEXT_SPRINT_STORIES,
} from "../../../shared/data/sprintPlanning.js";
import { ACTORS, STORY_REFERENCE, WORLD } from "../../../shared/data/world.js";
import {
  HEADER_ACTIVITY_KIND,
  NARRATIVE_INPUT,
} from "../../../shared/data/workspaceHeader.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import { STAGE } from "../data/chainStates.js";
import { THIRD_SPRINT, THIRD_SPRINT_STORIES } from "../data/sprintPlanning.js";
import {
  ALL_DEFECT_LOG_IDS,
  BLOCKED_COMMIT,
  CRITICAL_BLOCK,
  CRITICAL_DEFECT_INPUT,
  EXPECTED_DECISION_FACTS,
  EXPECTED_DEFECT_BLOCKS,
  EXPECTED_DEFECT_STATUS_RUN,
  EXPECTED_RESOLUTION_PRESENCE,
  EXPECTED_UNRENDERED_DECISION_COLUMNS,
  FIRST_POST_CUTOVER_NUMBER,
  HUMAN_ENTRY_TIMELINE,
  LATER_DECISION_INPUT,
  ORDER_EXAMPLE,
  TIED_ACTIVITIES,
  TWO_WRITER_TIMELINE,
} from "../data/workspaceRegisters.js";
import {
  readRegisters,
  readStoredColumns,
  readVerbRegisters,
} from "../support/chainRegistersHarness.js";
import { addNarrativeEntry } from "../support/headerActions.js";
import {
  seedDayOneWorld,
  type DayOneWorld,
} from "../support/seedDayOneWorld.js";
import {
  planSprint,
  planSprintThroughVerb,
} from "../support/sprintPlanningActions.js";
import {
  buildVerbContext,
  expectFailure,
  expectSuccess,
} from "../support/verbHarness.js";
import {
  activityOfKind,
  ascendingIdsOf,
  blankRationaleCountOf,
  decisionFactsOf,
  defectBlocksOf,
  expectedScopeSprints,
  idsOf,
  incompleteTimelineRowsOf,
  logIdsOf,
  openResolutionsOf,
  resolutionPresenceOf,
  rowsWithIds,
  runsOutOfNumberOrder,
  scopeSprintsOf,
  seedTiedActivities,
  timelineOf,
  unrecordedRationalesOf,
  unrenderedDecisionColumnsOf,
} from "../support/workspaceRegisters.js";

const completeStage = new CompleteStageVerb();
const logDefect = new LogDefectVerb();
const recordDecision = new RecordDecisionVerb();

describe("the workspace registers on the project view", () => {
  let service: cds.Service;
  let world: DayOneWorld;
  let agent: ReturnType<typeof buildVerbContext>;

  beforeAll(async () => {
    await trackerServer;
    service = await connectTrackerService();
  });

  beforeEach(async () => {
    world = await seedDayOneWorld();
    agent = buildVerbContext(service, ACTORS.IMPLEMENTER);
  });

  describe("the Defect register", () => {
    /** Workspace-wide, so the Active sprint never hides older rows. */
    it("lists every Defect in the workspace once, Open rows first, each scoped to its recorded sprint", async () => {
      const view = await readRegisters(world.workspaceId);

      expect([...logIdsOf(view.defects)].sort()).toEqual(ALL_DEFECT_LOG_IDS);
      expect(view.defects.map(defect => defect.status_code)).toEqual(
        EXPECTED_DEFECT_STATUS_RUN,
      );
      expect(scopeSprintsOf(view.defects, world)).toEqual(
        expectedScopeSprints(),
      );
    });

    /** The empty cell is structural, never a placeholder. */
    it("carries a resolution on every Closed row and null on every Open row, the Open block leading", async () => {
      const view = await readRegisters(world.workspaceId);

      expect(resolutionPresenceOf(view.defects)).toEqual(
        EXPECTED_RESOLUTION_PRESENCE,
      );
      expect(openResolutionsOf(view.defects)).toEqual(
        Array.from({ length: 7 }, () => null),
      );
    });

    /** Status outranks severity; the number keeps ties in log order. */
    it("orders Open before Closed, then worst severity first, then by ID", async () => {
      const view = await readRegisters(world.workspaceId);
      const order = logIdsOf(view.defects);

      expect(defectBlocksOf(view.defects)).toEqual(EXPECTED_DEFECT_BLOCKS);
      expect(runsOutOfNumberOrder(view.defects)).toEqual([]);
      expect(order.indexOf(ORDER_EXAMPLE.OPEN_MEDIUM)).toBeLessThan(
        order.indexOf(ORDER_EXAMPLE.CLOSED_HIGH_FIRST),
      );
      expect(order.indexOf(ORDER_EXAMPLE.CLOSED_HIGH_SECOND)).toBeLessThan(
        order.indexOf(ORDER_EXAMPLE.CLOSED_MEDIUM),
      );
    });

    /** A row logged last still ranks by its facts, not its arrival. */
    it("puts a Critical Defect logged after cutover at the top of the register", async () => {
      expectSuccess(
        await logDefect.run(agent, {
          story: STORY_REFERENCE,
          ...CRITICAL_DEFECT_INPUT,
        }),
      );

      const view = await readRegisters(world.workspaceId);

      expect(view.defects).toHaveLength(28);
      expect(defectBlocksOf(view.defects)).toEqual([
        CRITICAL_BLOCK,
        ...EXPECTED_DEFECT_BLOCKS,
      ]);
    });

    /** Continuing the log's sequence means no clash with a used number. */
    it("numbers a Defect logged after cutover one past the migrated log", async () => {
      expectSuccess(
        await logDefect.run(agent, {
          story: STORY_REFERENCE,
          ...CRITICAL_DEFECT_INPUT,
        }),
      );

      const [critical] = (await readRegisters(world.workspaceId)).defects;

      expect(critical.title).toBe(CRITICAL_DEFECT_INPUT.title);
      expect(critical.number).toBe(FIRST_POST_CUTOVER_NUMBER);
    });
  });

  describe("the Decision register", () => {
    /** A sprint-scoped list would show none; the missing reason stays null. */
    it("lists all five checkpoint decisions while another sprint is Active, one rationale null, the decidedAt tie broken by ID", async () => {
      const view = await readRegisters(world.workspaceId);
      const stored = await readStoredColumns(world.workspaceId);
      const unrecorded = unrecordedRationalesOf(view.decisions);

      expect(world.activeSprintId).toBe(world.sprintIds[SPRINT.W1_S3]);
      expect(decisionFactsOf(view.decisions)).toEqual(
        Array.from(
          { length: EXPECTED_DECISIONS.COUNT },
          () => EXPECTED_DECISION_FACTS,
        ),
      );
      expect(unrenderedDecisionColumnsOf(stored.decisions)).toEqual(
        Array.from(
          { length: EXPECTED_DECISIONS.COUNT },
          () => EXPECTED_UNRENDERED_DECISION_COLUMNS,
        ),
      );
      expect(unrecorded).toHaveLength(EXPECTED_DECISIONS.NULL_RATIONALE_COUNT);
      expect(unrecorded[0]).toContain(
        EXPECTED_DECISIONS.NULL_RATIONALE_SUBJECT,
      );
      expect(blankRationaleCountOf(view.decisions)).toBe(0);
      expect(idsOf(view.decisions)).toEqual(ascendingIdsOf(view.decisions));
    });

    /** decidedAt leads, so a newer decision tops the list. */
    it("puts a decision recorded after cutover above the five tied checkpoint decisions", async () => {
      expectSuccess(
        await recordDecision.run(agent, {
          target: WORLD.WORKSPACE.slug,
          ...LATER_DECISION_INPUT,
        }),
      );

      const view = await readRegisters(world.workspaceId);
      const [newest, ...checkpoint] = view.decisions;

      expect(view.decisions).toHaveLength(EXPECTED_DECISIONS.COUNT + 1);
      expect(newest.decision).toBe(LATER_DECISION_INPUT.decision);
      expect(idsOf(checkpoint)).toEqual(ascendingIdsOf(checkpoint));
    });
  });

  describe("the Activity timeline", () => {
    /** Written after the migration row, happened twenty days before it. */
    it("orders rows by occurredAt descending, never by createdAt, and reading it writes no row", async () => {
      await addNarrativeEntry(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.STATUS_UPDATE,
        NARRATIVE_INPUT.TEXT,
      );

      const view = await readRegisters(world.workspaceId);
      const reread = await readRegisters(world.workspaceId);
      const stored = await readStoredColumns(world.workspaceId);
      const migration = activityOfKind(
        stored.activities,
        ACTIVITY_KIND.MIGRATION,
      );
      const checkpoint = activityOfKind(
        stored.activities,
        ACTIVITY_KIND.CHECKPOINT,
      );

      expect(timelineOf(view.activities)).toEqual(HUMAN_ENTRY_TIMELINE);
      expect(Date.parse(checkpoint.createdAt)).toBeGreaterThan(
        Date.parse(migration.createdAt),
      );
      expect(Date.parse(checkpoint.occurredAt)).toBeLessThan(
        Date.parse(migration.occurredAt),
      );
      expect(timelineOf(reread.activities)).toEqual(HUMAN_ENTRY_TIMELINE);
    });

    /** Without the ID tiebreak, two reads may order same-instant rows apart. */
    it("breaks an occurredAt tie by ascending stored ID", async () => {
      await seedTiedActivities(world.workspaceId, TIED_ACTIVITIES);

      const view = await readRegisters(world.workspaceId);

      expect(idsOf(rowsWithIds(view.activities, TIED_ACTIVITIES.ids))).toEqual(
        [...TIED_ACTIVITIES.ids].sort(),
      );
    });

    /** Only the actor tells a kind's two writers apart. */
    it("carries both sprintPlanned rows with their own actors, newest first, in the shape every row has", async () => {
      expectSuccess(
        await planSprintThroughVerb(service, NEXT_SPRINT, NEXT_SPRINT_STORIES),
      );
      await planSprint(world.workspaceId, THIRD_SPRINT, THIRD_SPRINT_STORIES[0]);

      const view = await readRegisters(world.workspaceId);

      expect(timelineOf(view.activities)).toEqual(TWO_WRITER_TIMELINE);
      expect(incompleteTimelineRowsOf(view.activities)).toEqual([]);
    });

    /** The timeline records what happened, so a refusal changes nothing. */
    it("shows the accepted entry and nothing for a commit the guard refused", async () => {
      await addNarrativeEntry(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.STATUS_UPDATE,
        NARRATIVE_INPUT.TEXT,
      );
      const before = await readRegisters(world.workspaceId);

      const refused = expectFailure(
        await completeStage.run(agent, {
          story: STORY_REFERENCE,
          stage: STAGE.COMMIT,
        }),
      );
      const after = await readRegisters(world.workspaceId);

      expect(refused).toMatchObject({
        status: BLOCKED_COMMIT.STATUS,
        code: BLOCKED_COMMIT.CODE,
        rule: BLOCKED_COMMIT.RULE,
      });
      expect(after.activities).toHaveLength(before.activities.length);
      expect(timelineOf(after.activities)).toEqual(HUMAN_ENTRY_TIMELINE);
    });
  });

  describe("the registers the project_view verb answers", () => {
    /** If only the page sorted, the agent could disagree on the top row. */
    it("orders Defects Open before Closed, then worst severity first, then by ID", async () => {
      const { defects } = await readVerbRegisters(agent);

      expect(defectBlocksOf(defects)).toEqual(EXPECTED_DEFECT_BLOCKS);
      expect(runsOutOfNumberOrder(defects)).toEqual([]);
    });

    /** All five share one decidedAt; the ID tiebreak keeps calls equal. */
    it("orders Decisions newest first, the decidedAt tie broken by ID", async () => {
      expectSuccess(
        await recordDecision.run(agent, {
          target: WORLD.WORKSPACE.slug,
          ...LATER_DECISION_INPUT,
        }),
      );

      const [newest, ...checkpoint] = (await readVerbRegisters(agent))
        .decisions;

      expect(newest.decision).toBe(LATER_DECISION_INPUT.decision);
      expect(idsOf(checkpoint)).toEqual(ascendingIdsOf(checkpoint));
    });

    /** The checkpoint was written after the migration row it predates. */
    it("orders Activities by occurredAt descending", async () => {
      await addNarrativeEntry(
        world.workspaceId,
        HEADER_ACTIVITY_KIND.STATUS_UPDATE,
        NARRATIVE_INPUT.TEXT,
      );

      const { activities } = await readVerbRegisters(agent);

      expect(timelineOf(activities)).toEqual(HUMAN_ENTRY_TIMELINE);
    });

    /** Same-instant ties are where agent and page can split. */
    it("breaks an Activity occurredAt tie by ascending stored ID, as the page does", async () => {
      await seedTiedActivities(world.workspaceId, TIED_ACTIVITIES);

      const { activities } = await readVerbRegisters(agent);

      expect(idsOf(rowsWithIds(activities, TIED_ACTIVITIES.ids))).toEqual(
        [...TIED_ACTIVITIES.ids].sort(),
      );
    });
  });
});
