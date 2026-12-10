import { setChainStates, setSubtasksComplete } from "../../../shared/support/seedWorld.js";
import { connectTrackerService, trackerServer } from "../../../shared/support/trackerHarness.js";
import { CODE_QUALITY_IN_PROGRESS } from "../data/chainStates.js";
import { TIER } from "../data/nextActionWorld.js";
import { BLOCKERS_WITH_CODE_QUALITY_OPEN, RECENT_FIVE } from "../data/projectViewSections.js";
import { NON_SORTABLE_COLUMNS, TABLE_SORT_ORDER } from "../data/projectViewMacros.js";
import {
  CHAIN_HEADER_FIELDS,
  CHAIN_TABLE_SHAPE,
  CHAINLESS_STORY_ID,
  CLOSED_STEP_TIMES,
  CODE_TEXT,
  COLUMN_CRITICALITY,
  COMPLETION_USER_SORT,
  RECENT_FIVE_STEPS_BY_NAME,
  RECENT_FIVE_UNDER_SORT,
  CRITICALITY_COLUMNS,
  EXPECTED_STORY_ROWS,
  MIGRATED_TASK_COUNT,
  QUEUE_BY_STEP_NAME,
  QUEUE_AND_CHAIN_ENTITIES,
  QUEUE_CRITICALITY,
  QUEUE_IN_CHAIN_ORDER,
  QUEUE_USER_SORT,
  STORIES_NAV,
  SUBTASK_CRITICALITY,
  TABLE_COLUMNS,
  TABLE_ENTITY,
  TASK_CRITICALITY,
} from "../data/queueAndChainTables.js";
import {
  allVariantSortsOf,
  codeTextsOf,
  criticalityByCodeOf,
  fieldGroupsOf,
  navigationTargetOf,
  readBuildTaskIdOf,
  readQueueRows,
  readStoryRows,
  readSubtaskRows,
  readTaskCountOf,
  readSortedCompletions,
  readTaskRows,
  seedSpreadCompletions,
  tableDeclarationOf,
  tableRestrictionsOf,
  tablesOfferingWritesOf,
  visiblePropertiesOf,
} from "../support/queueAndChainTables.js";
import { readMilestoneIdOf } from "../support/readChain.js";
import {
  blockersOf,
  completionRowKeysOf,
  rowKeysOf,
  seedOtherWorkspaceStory,
} from "../support/readSections.js";
import { seedDayOneWorld, type DayOneWorld } from "../support/seedDayOneWorld.js";

describe("the queue and chain tables of the project view", () => {
  beforeAll(async () => {
    await trackerServer;
  });

  describe("as the service declares them", () => {
    /** The Stories table binds a navigation; without it there is no list read for the table to issue. */
    it("gives the view row a stories navigation", () => {
      expect(navigationTargetOf(TABLE_ENTITY.PROJECT_VIEW, STORIES_NAV)).not.toBeNull();
    });

    /** A macros:Table renders exactly its LineItem; a missing or extra column is the table the page shows. */
    it("declares the queue, recently completed and Stories columns in their order", () => {
      const storiesEntity = navigationTargetOf(TABLE_ENTITY.PROJECT_VIEW, STORIES_NAV) as string;

      expect(tableDeclarationOf(TABLE_ENTITY.QUEUE).columns).toEqual(TABLE_COLUMNS.QUEUE);
      expect(tableDeclarationOf(TABLE_ENTITY.COMPLETIONS).columns).toEqual(
        TABLE_COLUMNS.COMPLETIONS,
      );
      expect(tableDeclarationOf(storiesEntity).columns).toEqual(TABLE_COLUMNS.STORIES);
    });

    /** The Tasks and Subtasks tables show their own stage columns beside the step's name, description and driver. */
    it("declares the Tasks and Subtasks columns, each stage column among them", () => {
      const tasks = tableDeclarationOf(TABLE_ENTITY.TASKS).columns;
      const subtasks = tableDeclarationOf(TABLE_ENTITY.SUBTASKS).columns;

      expect(tasks).toHaveLength(CHAIN_TABLE_SHAPE.TASKS.count);
      expect(tasks).toEqual(expect.arrayContaining([...CHAIN_TABLE_SHAPE.TASKS.owned]));
      expect(subtasks).toHaveLength(CHAIN_TABLE_SHAPE.SUBTASKS.count);
      expect(subtasks).toEqual(expect.arrayContaining([...CHAIN_TABLE_SHAPE.SUBTASKS.owned]));
    });

    /** A status column without a Criticality path renders grey text, which is the hand-built status this story removes. */
    it("colours every status and kind column from its criticality column", () => {
      const storiesEntity = navigationTargetOf(TABLE_ENTITY.PROJECT_VIEW, STORIES_NAV) as string;

      expect(tableDeclarationOf(TABLE_ENTITY.QUEUE).criticalityOf).toEqual(
        COLUMN_CRITICALITY.QUEUE,
      );
      expect(tableDeclarationOf(TABLE_ENTITY.TASKS).criticalityOf).toEqual(
        COLUMN_CRITICALITY.TASKS,
      );
      expect(tableDeclarationOf(TABLE_ENTITY.SUBTASKS).criticalityOf).toEqual(
        COLUMN_CRITICALITY.SUBTASKS,
      );
      expect(tableDeclarationOf(storiesEntity).criticalityOf).toEqual(
        COLUMN_CRITICALITY.STORIES,
      );
    });

    /** A raw code in a cell reads "notStarted"; the code list's name is what the reader is meant to see. */
    it("shows each stage and step code through its code list's name", () => {
      expect(codeTextsOf(TABLE_ENTITY.TASKS, Object.keys(CODE_TEXT.TASKS))).toEqual(
        CODE_TEXT.TASKS,
      );
      expect(codeTextsOf(TABLE_ENTITY.SUBTASKS, Object.keys(CODE_TEXT.SUBTASKS))).toEqual(
        CODE_TEXT.SUBTASKS,
      );
    });

    /** The default order is the server's declaration; a table without it shows rows in whatever order the store gave. */
    it("declares each chain table's default sort, and none on the handler-ordered queue", () => {
      const storiesEntity = navigationTargetOf(TABLE_ENTITY.PROJECT_VIEW, STORIES_NAV) as string;

      expect(tableDeclarationOf(storiesEntity).sort).toEqual(TABLE_SORT_ORDER.STORIES);
      expect(tableDeclarationOf(TABLE_ENTITY.TASKS).sort).toEqual(TABLE_SORT_ORDER.TASKS);
      expect(tableDeclarationOf(TABLE_ENTITY.SUBTASKS).sort).toEqual(TABLE_SORT_ORDER.SUBTASKS);
      expect(tableDeclarationOf(TABLE_ENTITY.COMPLETIONS).sort).toEqual(
        TABLE_SORT_ORDER.RECENT_COMPLETIONS,
      );
      expect(allVariantSortsOf(TABLE_ENTITY.QUEUE).every(sort => sort === null)).toBe(true);
    });

    /** Every write on the page is a bound action; a Create or Delete button would write past the verbs. */
    it("offers neither Create nor Delete on any entity the queue and chain tables read", () => {
      const storiesEntity = navigationTargetOf(TABLE_ENTITY.PROJECT_VIEW, STORIES_NAV) as string;
      const offering = tablesOfferingWritesOf([...QUEUE_AND_CHAIN_ENTITIES, storiesEntity]);

      expect(offering).toEqual([]);
    });

    /** A virtual has no column in the store; sorting or filtering on it sends SQL the database cannot answer. */
    it("refuses to sort or filter on every handler-filled column of the queue, recently completed and Stories", () => {
      const storiesEntity = navigationTargetOf(TABLE_ENTITY.PROJECT_VIEW, STORIES_NAV) as string;
      const queue = tableRestrictionsOf(TABLE_ENTITY.QUEUE);
      const completions = tableRestrictionsOf(TABLE_ENTITY.COMPLETIONS);
      const stories = tableRestrictionsOf(storiesEntity);

      expect(queue.nonSortable).toEqual(expect.arrayContaining([...NON_SORTABLE_COLUMNS.TASK_QUEUE]));
      expect(queue.nonFilterable).toEqual(
        expect.arrayContaining([...NON_SORTABLE_COLUMNS.TASK_QUEUE]),
      );
      expect(completions.nonSortable).toEqual(
        expect.arrayContaining([...NON_SORTABLE_COLUMNS.RECENT_COMPLETIONS]),
      );
      expect(completions.nonFilterable).toEqual(
        expect.arrayContaining([...NON_SORTABLE_COLUMNS.RECENT_COMPLETIONS]),
      );
      expect(stories.nonSortable).toEqual(expect.arrayContaining([...NON_SORTABLE_COLUMNS.STORIES]));
      expect(stories.nonFilterable).toEqual(
        expect.arrayContaining([...NON_SORTABLE_COLUMNS.STORIES]),
      );
    });

    /** A criticality is a colour, not a value; offered as a column it shows the reader a bare 0 to 5. */
    it("hides every criticality column from the reader", () => {
      const storiesEntity = navigationTargetOf(TABLE_ENTITY.PROJECT_VIEW, STORIES_NAV) as string;

      expect(visiblePropertiesOf(TABLE_ENTITY.QUEUE, CRITICALITY_COLUMNS.QUEUE)).toEqual([]);
      expect(visiblePropertiesOf(TABLE_ENTITY.TASKS, CRITICALITY_COLUMNS.TASKS)).toEqual([]);
      expect(visiblePropertiesOf(TABLE_ENTITY.SUBTASKS, CRITICALITY_COLUMNS.SUBTASKS)).toEqual(
        [],
      );
      expect(
        visiblePropertiesOf(TABLE_ENTITY.MILESTONES, CRITICALITY_COLUMNS.MILESTONES),
      ).toEqual([]);
      expect(visiblePropertiesOf(storiesEntity, CRITICALITY_COLUMNS.MILESTONES)).toEqual([]);
    });

    /** The chain header is a form over these five; a derived status there would contradict the stages below it. */
    it("declares the chain header as one Milestone field group of story, type, description, UI flag and stage count", () => {
      expect(fieldGroupsOf(TABLE_ENTITY.MILESTONES)).toContainEqual([...CHAIN_HEADER_FIELDS]);
    });
  });

  describe("as the page reads them on the migrated workspace", () => {
    let world: DayOneWorld;

    beforeEach(async () => {
      world = await seedDayOneWorld();
    });

    /** The Stories table replaces the hand-built selector list; its rows, order and colours are that list's. */
    it("lists every story of the workspace once, earlier sprint first, each with its sprint, status and colour", async () => {
      await seedOtherWorkspaceStory();

      const rows = await readStoryRows(world.workspaceId, TABLE_SORT_ORDER.STORIES);

      expect(rows).toEqual(EXPECTED_STORY_ROWS.map(row => ({ ...row })));
    });

    /** The never-recorded strip shows on a zero count; a missing or wrong count shows it on a chain or hides it on none. */
    it("counts the stages of the recorded chain and zero on a chainless story", async () => {
      const chainless = await readMilestoneIdOf(world.workspaceId, CHAINLESS_STORY_ID);

      expect(await readTaskCountOf(world.backlogMilestoneId)).toBe(MIGRATED_TASK_COUNT);
      expect(await readTaskCountOf(chainless)).toBe(0);
    });

    /** Each stage's status and kind colour comes from the projection; a wrong case branch paints a running stage as done. */
    it("colours every stage of the selected story by its status and kind", async () => {
      await setChainStates(world.backlogMilestoneId, CODE_QUALITY_IN_PROGRESS);
      const rows = await readTaskRows(world.backlogMilestoneId, TABLE_SORT_ORDER.TASKS);

      expect(criticalityByCodeOf(rows, row => row.step_code, CRITICALITY_COLUMNS.TASKS)).toEqual(
        TASK_CRITICALITY,
      );
    });

    /** The Subtasks table colours closed steps Success and open ones None, with no icon. */
    it("colours every workflow step of the build stage by its status", async () => {
      await setChainStates(world.backlogMilestoneId, CODE_QUALITY_IN_PROGRESS);
      const buildId = await readBuildTaskIdOf(world.backlogMilestoneId);
      await setSubtasksComplete(buildId, CLOSED_STEP_TIMES);

      const rows = await readSubtaskRows(buildId, TABLE_SORT_ORDER.SUBTASKS);

      expect(criticalityByCodeOf(rows, row => row.step_code, CRITICALITY_COLUMNS.SUBTASKS)).toEqual(
        SUBTASK_CRITICALITY,
      );
    });

    /** The queue colours its rows exactly as the Tasks table colours the same stages. */
    it("colours every queue row by its stage's status and kind", async () => {
      await setChainStates(world.backlogMilestoneId, CODE_QUALITY_IN_PROGRESS);
      const rows = await readQueueRows(world.workspaceId, null);

      expect(criticalityByCodeOf(rows, row => row.stepCode, CRITICALITY_COLUMNS.QUEUE)).toEqual(
        QUEUE_CRITICALITY,
      );
    });

    /** A column-header sort is the reader's choice; re-ranking over it makes the sort a no-op, and dropping the derivations blanks tier and blocker. */
    it("orders the queue by tier and chain with no sort sent, and by the reader's sort when one is sent, still placing every row", async () => {
      await setChainStates(world.backlogMilestoneId, CODE_QUALITY_IN_PROGRESS);
      const unsorted = await readQueueRows(world.workspaceId, null);
      const byName = await readQueueRows(world.workspaceId, QUEUE_USER_SORT);

      expect(unsorted.map(row => row.stepCode)).toEqual(QUEUE_IN_CHAIN_ORDER);
      expect(byName.map(row => row.stepCode)).toEqual(QUEUE_BY_STEP_NAME);
      expect(new Set(byName.map(row => row.tier))).toEqual(new Set([TIER.RESUMING]));
      expect(blockersOf(byName)).toEqual(BLOCKERS_WITH_CODE_QUALITY_OPEN);
    });
  });

  describe("as the recently completed table reads them under a reader's sort", () => {
    let workspaceId: string;

    beforeEach(async () => {
      workspaceId = await seedSpreadCompletions(await connectTrackerService());
    });

    /** The section is the five newest closures; a sort applied before the cut would show the oldest instead. */
    it("answers the five newest completions oldest first or newest first, as the time column is sorted", async () => {
      const oldestFirst = await readSortedCompletions(workspaceId, COMPLETION_USER_SORT.OLDEST_FIRST);
      const newestFirst = await readSortedCompletions(workspaceId, COMPLETION_USER_SORT.NEWEST_FIRST);

      expect(completionRowKeysOf(oldestFirst.rows)).toEqual(RECENT_FIVE_UNDER_SORT.OLDEST_FIRST);
      expect(completionRowKeysOf(newestFirst.rows)).toEqual(RECENT_FIVE_UNDER_SORT.NEWEST_FIRST);
    });

    /** Re-ranking over the reader's sort makes the column-header sort a no-op on the stage column. */
    it("answers the five newest completions in step name order, both directions", async () => {
      const ascending = await readSortedCompletions(workspaceId, COMPLETION_USER_SORT.STEP_NAME_ASC);
      const descending = await readSortedCompletions(workspaceId, COMPLETION_USER_SORT.STEP_NAME_DESC);

      expect(ascending.rows.map(row => row.stepCode)).toEqual(RECENT_FIVE_STEPS_BY_NAME.ASC);
      expect(descending.rows.map(row => row.stepCode)).toEqual(RECENT_FIVE_STEPS_BY_NAME.DESC);
      expect(new Set(rowKeysOf(ascending.rows))).toEqual(new Set(rowKeysOf([...RECENT_FIVE])));
    });

    /** A sort on the story column must regroup the same five rows, never draw in an older closure. */
    it("answers the five newest completions in story order, both directions", async () => {
      const ascending = await readSortedCompletions(workspaceId, COMPLETION_USER_SORT.STORY_ASC);
      const descending = await readSortedCompletions(workspaceId, COMPLETION_USER_SORT.STORY_DESC);

      expect(completionRowKeysOf(ascending.rows)).toEqual(RECENT_FIVE_UNDER_SORT.STORY_ASC);
      expect(completionRowKeysOf(descending.rows)).toEqual(RECENT_FIVE_UNDER_SORT.STORY_DESC);
    });

    /** With no sort the handler owns the order; the section reads newest first, as it always has. */
    it("answers the five newest completions newest first when no sort is sent", async () => {
      const page = await readSortedCompletions(workspaceId, null);

      expect(completionRowKeysOf(page.rows)).toEqual(RECENT_FIVE_UNDER_SORT.NEWEST_FIRST);
    });

    /** A count past the cap makes the table offer rows the section never shows. */
    it("counts the section at the cap whether or not a sort is sent", async () => {
      const sorted = await readSortedCompletions(workspaceId, COMPLETION_USER_SORT.STORY_ASC);
      const unsorted = await readSortedCompletions(workspaceId, null);

      expect(sorted.count).toBe(RECENT_FIVE.length);
      expect(unsorted.count).toBe(RECENT_FIVE.length);
    });
  });
});
