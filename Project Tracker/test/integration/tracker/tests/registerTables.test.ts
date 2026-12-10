import type cds from "@sap/cds";

import { LogDefectVerb } from "../../../../mcp/verbs/logDefect.js";
import { RecordDecisionVerb } from "../../../../mcp/verbs/recordDecision.js";
import { StartStageVerb } from "../../../../mcp/verbs/startStage.js";
import {
  EXPECTED_DECISIONS,
  SPRINT,
} from "../../migration/data/financialPlannerSnapshot.js";
import {
  ACTORS,
  STORY_REFERENCE,
  WORLD,
} from "../../../shared/data/world.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import { STAGE } from "../data/chainStates.js";
import {
  CRITICALITY_BY_CODE,
  NON_SORTABLE_COLUMNS,
  TABLE_SORT_ORDER,
} from "../data/projectViewMacros.js";
import {
  ACTOR_CRITICALITY,
  ANNOTATION_TERM,
  DEFECT_CODE_COLUMN,
  DEFECT_RANK_COLUMNS,
  FIRST_POST_CUTOVER_NUMBER_TEXT,
  MULTI_LINE_COLUMN,
  REGISTER_ENTITY,
  SECOND_POST_CUTOVER_NUMBER_TEXT,
  SPRINT_DEFECT_INPUT,
  STORY_DECISION_INPUT,
  STORY_DEFECT_INPUT,
  UNSCOPED_DEFECT,
  UNSCOPED_DEFECT_NUMBER_TEXT,
  WORKSPACE_DECISION_INPUT,
  WORKSPACE_SCOPE,
} from "../data/registerTables.js";
import { TIED_ACTIVITIES } from "../data/workspaceRegisters.js";
import {
  codeTextPathOf,
  declaredSortsOf,
  lineItemCriticalityPathsOf,
  propertyTermOf,
  restrictedColumnsOf,
  unhiddenPropertiesOf,
  writeOffersOf,
} from "../support/headerRegisterAnnotations.js";
import {
  criticalityByCode,
  readActorCriticalities,
  readDecisionCells,
  readDecisionsUnselected,
  readDefectCells,
  readDefectsUnselected,
  readServiceMessageTexts,
  recordedRationaleMismatchesOf,
  scopeByNumberText,
  seedUnscopedDefect,
  targetTextByDecision,
  targetTextsExcept,
  unrecordedRationaleTextsOf,
} from "../support/registerTableReads.js";
import {
  seedDayOneWorld,
  type DayOneWorld,
} from "../support/seedDayOneWorld.js";
import { buildVerbContext, expectSuccess } from "../support/verbHarness.js";
import {
  expectedScopeSprints,
  seedTiedActivities,
} from "../support/workspaceRegisters.js";

describe("the register tables on the project view", () => {
  let world: DayOneWorld;

  beforeAll(async () => {
    await trackerServer;
    const service: cds.Service = await connectTrackerService();
    const agent = buildVerbContext(service, ACTORS.IMPLEMENTER);
    world = await seedDayOneWorld();
    expectSuccess(
      await new LogDefectVerb().run(agent, {
        story: STORY_REFERENCE,
        ...STORY_DEFECT_INPUT,
      }),
    );
    expectSuccess(
      await new LogDefectVerb().run(agent, {
        workspace: WORLD.WORKSPACE.slug,
        ...SPRINT_DEFECT_INPUT,
      }),
    );
    await seedUnscopedDefect(world.workspaceId, UNSCOPED_DEFECT);
    expectSuccess(
      await new RecordDecisionVerb().run(agent, WORKSPACE_DECISION_INPUT),
    );
    expectSuccess(await new RecordDecisionVerb().run(agent, STORY_DECISION_INPUT));
    await seedTiedActivities(world.workspaceId, TIED_ACTIVITIES);
    expectSuccess(
      await new StartStageVerb().run(agent, {
        story: STORY_REFERENCE,
        stage: STAGE.BUILD,
      }),
    );
  });

  describe("the Defect table", () => {
    /** Severity colours by tier, so a Critical row must stand out as an error, not blend with Medium. */
    it("colours Critical and High rows Error and Medium and Low rows Warning", async () => {
      const rows = await readDefectCells(world.workspaceId);

      expect(
        criticalityByCode(rows, "severity_code", "severityCriticality"),
      ).toEqual(CRITICALITY_BY_CODE.DEFECT_SEVERITY);
    });

    /** A Closed row is neutral with no icon, which needs 0; a null would leave the colour to FE's default. */
    it("colours Open rows Information and Closed rows neutral", async () => {
      const rows = await readDefectCells(world.workspaceId);

      expect(criticalityByCode(rows, "status_code", "statusCriticality")).toEqual(
        CRITICALITY_BY_CODE.DEFECT_STATUS,
      );
    });

    /** The page no longer formats cells, so the log number and the scope must arrive from the server ready to show. */
    it("shows each number in the log's padded form and scopes each row to its story, else its sprint, else the workspace", async () => {
      const rows = await readDefectCells(world.workspaceId);

      expect(scopeByNumberText(rows)).toEqual({
        ...expectedScopeSprints(),
        [FIRST_POST_CUTOVER_NUMBER_TEXT]: STORY_REFERENCE,
        [SECOND_POST_CUTOVER_NUMBER_TEXT]: SPRINT.W1_S3,
        [UNSCOPED_DEFECT_NUMBER_TEXT]: WORKSPACE_SCOPE,
      });
    });

    /** Only a verb's read answers stored columns alone; an OData client sending no $select is owed every cell. */
    it("fills the number and scope on an OData read that selects no columns", async () => {
      const rows = await readDefectsUnselected(world.workspaceId);

      expect(scopeByNumberText(rows)).toEqual({
        ...expectedScopeSprints(),
        [FIRST_POST_CUTOVER_NUMBER_TEXT]: STORY_REFERENCE,
        [SECOND_POST_CUTOVER_NUMBER_TEXT]: SPRINT.W1_S3,
        [UNSCOPED_DEFECT_NUMBER_TEXT]: WORKSPACE_SCOPE,
      });
    });

    /** A code cell without its code list's text shows the raw code, not the word a reader knows. */
    it("declares severity and status with their code list's text", () => {
      expect(
        codeTextPathOf(
          REGISTER_ENTITY.DEFECTS,
          DEFECT_CODE_COLUMN.SEVERITY.column,
          DEFECT_CODE_COLUMN.SEVERITY.association,
        ),
      ).toBe(DEFECT_CODE_COLUMN.SEVERITY.text);
      expect(
        codeTextPathOf(
          REGISTER_ENTITY.DEFECTS,
          DEFECT_CODE_COLUMN.STATUS.column,
          DEFECT_CODE_COLUMN.STATUS.association,
        ),
      ).toBe(DEFECT_CODE_COLUMN.STATUS.text);
    });

    /** Without a declared sort the table sends no order and the register loses Open-first. */
    it("declares its default order as status rank, severity rank, then number", () => {
      expect(declaredSortsOf(REGISTER_ENTITY.DEFECTS)).toContainEqual([
        ...TABLE_SORT_ORDER.DEFECTS,
      ]);
    });

    /** A rank or criticality column offered in personalization shows a bare number nobody can read. */
    it("hides its rank and criticality columns", () => {
      const columns = [
        ...DEFECT_RANK_COLUMNS,
        ...lineItemCriticalityPathsOf(REGISTER_ENTITY.DEFECTS),
      ];

      expect(columns.length).toBeGreaterThan(DEFECT_RANK_COLUMNS.length);
      expect(unhiddenPropertiesOf(REGISTER_ENTITY.DEFECTS, columns)).toEqual([]);
    });

    /** A virtual has no column in the store, so a sort or filter on it fails the whole read. */
    it("refuses to sort or filter on its number text and scope", () => {
      const restricted = restrictedColumnsOf(REGISTER_ENTITY.DEFECTS);

      expect(restricted.nonSortable).toEqual(
        expect.arrayContaining([...NON_SORTABLE_COLUMNS.DEFECTS]),
      );
      expect(restricted.nonFilterable).toEqual(
        expect.arrayContaining([...NON_SORTABLE_COLUMNS.DEFECTS]),
      );
    });

    /** Show More is the description's expansion; a single-line cell would cut it with no way to read the rest. */
    it("declares the description a multi-line text", () => {
      expect(
        propertyTermOf(
          REGISTER_ENTITY.DEFECTS,
          MULTI_LINE_COLUMN.DEFECT_DESCRIPTION,
          ANNOTATION_TERM.MULTI_LINE_TEXT,
        ),
      ).toBe(true);
    });
  });

  describe("the Decision table", () => {
    /** A blank rationale reads as a field that failed to load; the absence must be said, in the service's words. */
    it("shows each recorded rationale as written and the one unrecorded rationale as the bundle's not-recorded text", async () => {
      const rows = await readDecisionCells(world.workspaceId);
      const unrecorded = unrecordedRationaleTextsOf(rows);

      expect(recordedRationaleMismatchesOf(rows)).toEqual([]);
      expect(unrecorded).toHaveLength(EXPECTED_DECISIONS.NULL_RATIONALE_COUNT);
      expect(unrecorded[0]).toEqual(expect.stringMatching(/not recorded/i));
      expect(readServiceMessageTexts()).toContain(unrecorded[0]);
    });

    /** The target cell is all that says what a decision governs, so each level must read as its own reference. */
    it("names each decision's target as its story, else its sprint, else the workspace", async () => {
      const rows = await readDecisionCells(world.workspaceId);
      const targets = targetTextByDecision(rows);

      expect(targets[STORY_DECISION_INPUT.decision]).toBe(STORY_REFERENCE);
      expect(targets[WORKSPACE_DECISION_INPUT.decision]).toBe(WORKSPACE_SCOPE);
      expect(
        targetTextsExcept(rows, [
          STORY_DECISION_INPUT.decision,
          WORKSPACE_DECISION_INPUT.decision,
        ]),
      ).toEqual(Array.from({ length: EXPECTED_DECISIONS.COUNT }, () => SPRINT.W1_S2));
    });

    /** Only a verb's read answers stored columns alone; an OData client sending no $select is owed every cell. */
    it("fills the rationale and target texts on an OData read that selects no columns", async () => {
      const rows = await readDecisionsUnselected(world.workspaceId);

      expect(recordedRationaleMismatchesOf(rows)).toEqual([]);
      expect(unrecordedRationaleTextsOf(rows)).toHaveLength(
        EXPECTED_DECISIONS.NULL_RATIONALE_COUNT,
      );
      expect(targetTextByDecision(rows)[STORY_DECISION_INPUT.decision]).toBe(
        STORY_REFERENCE,
      );
    });

    /** The newest decision leads, and the ID keeps same-day decisions in one order on every read. */
    it("declares its default order as decidedAt descending, then ID", () => {
      expect(declaredSortsOf(REGISTER_ENTITY.DECISIONS)).toContainEqual([
        ...TABLE_SORT_ORDER.DECISIONS,
      ]);
    });

    /** Both cells are filled after the read, so sorting or filtering on them would fail it. */
    it("refuses to sort or filter on its rationale and target texts", () => {
      const restricted = restrictedColumnsOf(REGISTER_ENTITY.DECISIONS);

      expect(restricted.nonSortable).toEqual(
        expect.arrayContaining([...NON_SORTABLE_COLUMNS.DECISIONS]),
      );
      expect(restricted.nonFilterable).toEqual(
        expect.arrayContaining([...NON_SORTABLE_COLUMNS.DECISIONS]),
      );
    });
  });

  describe("the Activity table", () => {
    /** Only a human's entry is coloured; a machine row rendering the same would hide Sandro's notes among the agents'. */
    it("colours a human's row Information and an agent's or the system's neutral", async () => {
      expect(await readActorCriticalities(world.workspaceId)).toEqual(
        CRITICALITY_BY_CODE.ACTOR_KIND,
      );
    });

    /** The colour reaches a cell only through a column's Criticality, and its source column must stay out of the picker. */
    it("colours a column by the actor criticality and hides that column", () => {
      expect(lineItemCriticalityPathsOf(REGISTER_ENTITY.ACTIVITIES)).toContain(
        ACTOR_CRITICALITY,
      );
      expect(
        unhiddenPropertiesOf(REGISTER_ENTITY.ACTIVITIES, [ACTOR_CRITICALITY]),
      ).toEqual([]);
    });

    /** Newest event first is the timeline's reading order; with no declared sort it arrives in store order. */
    it("declares its default order as occurredAt descending", () => {
      expect(declaredSortsOf(REGISTER_ENTITY.ACTIVITIES)).toContainEqual([
        ...TABLE_SORT_ORDER.ACTIVITIES,
      ]);
    });

    /** Show More is the payload's expansion; a single-line cell would cut it with no way to read the rest. */
    it("declares the payload a multi-line text", () => {
      expect(
        propertyTermOf(
          REGISTER_ENTITY.ACTIVITIES,
          MULTI_LINE_COLUMN.ACTIVITY_PAYLOAD,
          ANNOTATION_TERM.MULTI_LINE_TEXT,
        ),
      ).toBe(true);
    });
  });

  describe("every register", () => {
    /** The registers are written only through the verbs, so a Create or Delete button would be a path around them. */
    it("hides Create and Delete on all three tables", () => {
      expect(
        Object.values(REGISTER_ENTITY).map(entity => writeOffersOf(entity)),
      ).toEqual(
        Object.values(REGISTER_ENTITY).map(() => ({
          createHidden: true,
          deleteHidden: true,
        })),
      );
    });
  });
});
