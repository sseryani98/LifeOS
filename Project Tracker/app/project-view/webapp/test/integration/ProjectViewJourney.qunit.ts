/// <reference types="qunit" />
import Opa5 from "sap/ui/test/Opa5";
import opaTest from "sap/ui/test/opaQunit";

import {
  ACTION_DIALOG,
  CHAIN,
  COMPLETION,
  FOCUS,
  HEADER_STATUS,
  NARRATIVE,
  PAGE,
  PLANNING,
  SIBLING_TABLES,
  STATUS_CELLS,
  TABLES,
} from "../data/page/constants";
import { buildStartOptions } from "../support/journeyStart";
import type { JourneyThen, JourneyWhen } from "../support/types";
import "./pages/ProjectView";

Opa5.extendConfig({ autoWait: true, timeout: 60 });

QUnit.module("Project View — tables and statuses");

/** The page is launched as its own component, never through another module's shell, and must bind to the store's one workspace. */
opaTest(
  "binds the page to the workspace the store holds",
  (given: Opa5, _when: unknown, then: JourneyThen) => {
    given.iStartMyUIComponent(buildStartOptions());

    then.onTheProjectViewPage.checkWorkspaceTitle(PAGE.WORKSPACE_NAME);
    then.onTheProjectViewPage.checkReadSucceeded();
  },
);

/** Each table's LineItem is the page's declaration; a dropped column, a Create or Delete the annotations hide, or a variant switch is a silent contract break. */
opaTest(
  "renders every table as an FE table with its declared columns and no create or delete",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    for (const table of Object.values(TABLES)) {
      then.onTheProjectViewPage.checkTableContract(table);
      then.onTheProjectViewPage.checkTableRowCount(table, table.rows);
    }
  },
);

/** A status never reads by colour alone or by none: each carries the criticality its projection declares, and a None one draws no icon. */
opaTest(
  "colours every status from the criticality its projection declares",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkFieldStatus(HEADER_STATUS.HEALTH.id, [
      HEADER_STATUS.HEALTH.cell,
    ]);
    then.onTheProjectViewPage.checkFieldStatus(HEADER_STATUS.SPRINT.id, [
      HEADER_STATUS.SPRINT.cell,
    ]);
    then.onTheProjectViewPage.checkFieldStatus(
      HEADER_STATUS.NEXT_ACTION.id,
      HEADER_STATUS.NEXT_ACTION.cells,
    );
    then.onTheProjectViewPage.checkStatusCells(TABLES.QUEUE, STATUS_CELLS.QUEUE);
    then.onTheProjectViewPage.checkStatusCells(TABLES.STORIES, STATUS_CELLS.STORIES);
    then.onTheProjectViewPage.checkStatusCells(TABLES.TASKS, STATUS_CELLS.TASKS);
    then.onTheProjectViewPage.checkStatusCells(TABLES.SUBTASKS, STATUS_CELLS.SUBTASKS);
    then.onTheProjectViewPage.checkStatusCells(TABLES.DEFECTS, STATUS_CELLS.DEFECTS);
    then.onTheProjectViewPage.checkStatusCells(
      TABLES.ACTIVITIES,
      STATUS_CELLS.ACTIVITIES,
    );
  },
);

/** The tier is the one next-action value no annotation renders; a formatter that cannot reach the i18n bundle leaves it blank. */
opaTest(
  "labels the next action's tier",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkNextActionTier(PAGE.NEXT_ACTION_TIER);
  },
);

/** The tag's colour and the tile's show-or-empty switch live only in view expressions; inverted, a failing run reads as a green pass. */
opaTest(
  "shows the latest run's gate as failing, with its declared figures",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkGateTile();
  },
);

QUnit.module("Project View — chain");

/** Bound after the page context, the chain fails every table on the page. */
opaTest(
  "opens the chain on the next action's story without blanking the tables beside it",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkChainHeader(CHAIN.RESUMED, CHAIN.HEADER_LABELS);
    then.onTheProjectViewPage.checkChainNeverRecorded(true);
    then.onTheProjectViewPage.checkSubtasksShown(true);
    then.onTheProjectViewPage.checkChainBoundToStory();
    for (const table of SIBLING_TABLES.ALL) {
      then.onTheProjectViewPage.checkTableRowCount(table, table.rows);
    }
    then.onTheProjectViewPage.checkNoMessages();
  },
);

/** A story with no stage was never recorded, which must not read as skipped or pending work, and the pick must survive a reload through the route. */
opaTest(
  "selects a pressed story and shows a chainless one as never recorded",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.selectTableRow(TABLES.STORIES, CHAIN.CHAINLESS_STORY);

    then.onTheProjectViewPage.checkChainHeader(CHAIN.CHAINLESS, CHAIN.HEADER_LABELS);
    then.onTheProjectViewPage.checkChainNeverRecorded(false);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.TASKS, 0);
    then.onTheProjectViewPage.checkSubtasksShown(false);
    then.onTheProjectViewPage.checkStoryInRoute(CHAIN.CHAINLESS_STORY);
  },
);

/** A queue row names its story only by reference, so the press must resolve it to the story's Milestone before the chain can show it. */
opaTest(
  "selects the story of a pressed queue row",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.selectTableRow(TABLES.QUEUE, CHAIN.RESUMED_STORY);

    then.onTheProjectViewPage.checkChainHeader(CHAIN.RESUMED, CHAIN.HEADER_LABELS);
    then.onTheProjectViewPage.checkChainNeverRecorded(true);
    then.onTheProjectViewPage.checkStoryInRoute(CHAIN.RESUMED_STORY);
  },
);

/** A completed row's story may have no open work left, so it is found among every story, not only the queue's. */
opaTest(
  "selects the story of a pressed recently completed row",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.selectTableRow(TABLES.COMPLETIONS, CHAIN.CLOSED_STORY);

    then.onTheProjectViewPage.checkChainHeader(CHAIN.CLOSED, CHAIN.HEADER_LABELS);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.TASKS, TABLES.TASKS.rows);
    then.onTheProjectViewPage.checkStoryInRoute(CHAIN.CLOSED_STORY);

    then.iTeardownMyUIComponent();
  },
);

/** A shared link names its story in the route; a cold open on a chainless one must still bind nothing to the page row and blank no sibling table. */
opaTest(
  "opens a deep-linked chainless story with every table beside it read",
  (given: Opa5, _when: unknown, then: JourneyThen) => {
    given.iStartMyUIComponent(
      buildStartOptions(`${PAGE.STORY_HASH_PREFIX}${CHAIN.CHAINLESS_STORY}`),
    );

    then.onTheProjectViewPage.checkChainHeader(CHAIN.CHAINLESS, CHAIN.HEADER_LABELS);
    then.onTheProjectViewPage.checkChainNeverRecorded(false);
    then.onTheProjectViewPage.checkSubtasksShown(false);
    for (const table of SIBLING_TABLES.ALL) {
      then.onTheProjectViewPage.checkTableRowCount(table, table.rows);
    }
    then.onTheProjectViewPage.checkNoMessages();
  },
);

QUnit.module("Project View — action dialogs");

/** The entry text has no key of its own, so only the mandatory parameter stops an empty write; the kind list is a filtered projection of the code list. */
opaTest(
  "blocks an empty narrative entry and offers exactly the three narrative kinds",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openActionDialog(
      ACTION_DIALOG.ADD_NARRATIVE_ENTRY_BUTTON_ID,
      ACTION_DIALOG.ADD_NARRATIVE_ENTRY,
    );
    when.onTheProjectViewPage.confirmActionDialog(ACTION_DIALOG.ADD_NARRATIVE_ENTRY);

    then.onTheProjectViewPage.checkDialogOpen(ACTION_DIALOG.ADD_NARRATIVE_ENTRY);
    then.onTheProjectViewPage.checkParametersBlocked(
      [NARRATIVE.TEXT_FIELD],
      [NARRATIVE.KIND_FIELD],
    );

    when.onTheProjectViewPage.openValueList(NARRATIVE.KIND_FIELD);

    then.onTheProjectViewPage.checkValueList(
      ACTION_DIALOG.ADD_NARRATIVE_ENTRY,
      NARRATIVE.KIND_FIELD,
      NARRATIVE.KINDS,
    );

    when.onTheProjectViewPage.cancelActionDialog(ACTION_DIALOG.ADD_NARRATIVE_ENTRY);

    then.onTheProjectViewPage.checkDialogClosed(ACTION_DIALOG.ADD_NARRATIVE_ENTRY);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.ACTIVITIES, TABLES.ACTIVITIES.rows);
  },
);

/** A sprint is born with its first story, so OK must hold until every story field is answered, and Ships UI is a choice the dialog never makes. */
opaTest(
  "proposes the next sprint's name and branch and blocks a sprint with no first story",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openActionDialog(
      ACTION_DIALOG.PLAN_SPRINT_BUTTON_ID,
      ACTION_DIALOG.PLAN_SPRINT,
    );

    then.onTheProjectViewPage.checkParameterValue(PLANNING.NAME_FIELD, PLANNING.DEFAULT_NAME);
    then.onTheProjectViewPage.checkParameterValue(PLANNING.BRANCH_FIELD, PLANNING.DEFAULT_BRANCH);
    then.onTheProjectViewPage.checkParameterValue(PLANNING.SHIPS_UI_FIELD, null);

    when.onTheProjectViewPage.confirmActionDialog(ACTION_DIALOG.PLAN_SPRINT);

    then.onTheProjectViewPage.checkDialogOpen(ACTION_DIALOG.PLAN_SPRINT);
    then.onTheProjectViewPage.checkParametersBlocked(
      PLANNING.STORY_FIELDS,
      PLANNING.OPTIONAL_FIELDS,
    );

    when.onTheProjectViewPage.openValueList(PLANNING.TYPE_FIELD);

    then.onTheProjectViewPage.checkValueList(
      ACTION_DIALOG.PLAN_SPRINT,
      PLANNING.TYPE_FIELD,
      PLANNING.TYPES,
    );

    when.onTheProjectViewPage.cancelActionDialog(ACTION_DIALOG.PLAN_SPRINT);

    then.onTheProjectViewPage.checkDialogClosed(ACTION_DIALOG.PLAN_SPRINT);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.STORIES, TABLES.STORIES.rows);
  },
);

QUnit.module("Project View — writes");

/** The action's side effects name the focus, its date and the log, so all three re-read in place; a missing one shows a stale page. */
opaTest(
  "saves the focus and shows it, its date and its log row without a reload",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.saveViewContext();
    when.onTheProjectViewPage.openActionDialog(
      ACTION_DIALOG.EDIT_FOCUS_BUTTON_ID,
      ACTION_DIALOG.SAVE_FOCUS,
    );
    when.onTheProjectViewPage.writeParameter(FOCUS.FIELD, FOCUS.SAVED_TEXT);
    when.onTheProjectViewPage.confirmActionDialog(ACTION_DIALOG.SAVE_FOCUS);

    then.onTheProjectViewPage.checkDialogClosed(ACTION_DIALOG.SAVE_FOCUS);
    then.onTheProjectViewPage.checkFocusSaved(FOCUS.SAVED_TEXT);
    then.onTheProjectViewPage.checkTableShowsText(TABLES.ACTIVITIES, FOCUS.ACTIVITY_KIND);
    then.onTheProjectViewPage.checkPageKept();
  },
);

/** Editing starts from the stored focus, or a save from the dialog silently erases it. */
opaTest(
  "opens Edit Focus on the stored focus",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openActionDialog(
      ACTION_DIALOG.EDIT_FOCUS_BUTTON_ID,
      ACTION_DIALOG.SAVE_FOCUS,
    );

    then.onTheProjectViewPage.checkParameterValue(FOCUS.FIELD, FOCUS.SAVED_TEXT);

    when.onTheProjectViewPage.cancelActionDialog(ACTION_DIALOG.SAVE_FOCUS);

    then.onTheProjectViewPage.checkDialogClosed(ACTION_DIALOG.SAVE_FOCUS);
  },
);

/** The picked kind and the text reach the write, and the log re-reads through the action's side effect. */
opaTest(
  "logs a narrative entry of the picked kind",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openActionDialog(
      ACTION_DIALOG.ADD_NARRATIVE_ENTRY_BUTTON_ID,
      ACTION_DIALOG.ADD_NARRATIVE_ENTRY,
    );
    when.onTheProjectViewPage.openValueList(NARRATIVE.KIND_FIELD);
    when.onTheProjectViewPage.selectValue(
      ACTION_DIALOG.ADD_NARRATIVE_ENTRY,
      NARRATIVE.KIND_FIELD,
      NARRATIVE.KIND_PICKED,
    );
    when.onTheProjectViewPage.writeParameter(NARRATIVE.TEXT_FIELD, NARRATIVE.TEXT);
    when.onTheProjectViewPage.confirmActionDialog(ACTION_DIALOG.ADD_NARRATIVE_ENTRY);

    then.onTheProjectViewPage.checkDialogClosed(ACTION_DIALOG.ADD_NARRATIVE_ENTRY);
    then.onTheProjectViewPage.checkTableShowsText(
      TABLES.ACTIVITIES,
      NARRATIVE.KIND_PICKED_NAME,
    );
    then.onTheProjectViewPage.checkPageKept();
  },
);

/** Planning changes the header, the stories, the queue and the open-work notice at once; each must re-read, and the first story's explicit No must be stored as typed. */
opaTest(
  "plans a sprint with its first story and shows it everywhere it lands",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openActionDialog(
      ACTION_DIALOG.PLAN_SPRINT_BUTTON_ID,
      ACTION_DIALOG.PLAN_SPRINT,
    );
    when.onTheProjectViewPage.writeStory(PLANNING.FIRST_STORY);
    when.onTheProjectViewPage.confirmActionDialog(ACTION_DIALOG.PLAN_SPRINT);
    when.onTheProjectViewPage.closeMessageDialog();

    then.onTheProjectViewPage.checkSprintName(PLANNING.PLANNED_SPRINT);
    then.onTheProjectViewPage.checkTableShowsText(TABLES.STORIES, PLANNING.FIRST_STORY_REF);
    then.onTheProjectViewPage.checkTableShowsText(TABLES.QUEUE, PLANNING.FIRST_STORY_REF);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.QUEUE, PLANNING.QUEUE_AFTER_PLAN);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.STORIES, PLANNING.STORIES_AFTER_PLAN);
    then.onTheProjectViewPage.checkPriorSprintNotice(
      [PLANNING.PRIOR_SPRINT, PLANNING.FIRST_STORY_REF],
      [],
    );
    then.onTheProjectViewPage.checkPageKept();

    when.onTheProjectViewPage.selectTableRow(TABLES.STORIES, PLANNING.FIRST_STORY_REF);

    then.onTheProjectViewPage.checkChainHeader(
      PLANNING.FIRST_STORY_CHAIN,
      CHAIN.HEADER_LABELS,
    );
  },
);

/** Add Story writes to the current sprint and the page must re-read its stories and queue by hand, or both show stale. */
opaTest(
  "adds a story to the current sprint and shows it",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openActionDialog(
      ACTION_DIALOG.ADD_STORY_BUTTON_ID,
      ACTION_DIALOG.ADD_STORY,
    );

    then.onTheProjectViewPage.checkParameterValue(PLANNING.SHIPS_UI_FIELD, null);

    when.onTheProjectViewPage.writeStory(PLANNING.ADDED_STORY);
    when.onTheProjectViewPage.confirmActionDialog(ACTION_DIALOG.ADD_STORY);

    then.onTheProjectViewPage.checkDialogClosed(ACTION_DIALOG.ADD_STORY);
    then.onTheProjectViewPage.checkTableShowsText(TABLES.STORIES, PLANNING.ADDED_STORY_REF);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.QUEUE, PLANNING.QUEUE_AFTER_ADD);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.STORIES, PLANNING.STORIES_AFTER_ADD);
    then.onTheProjectViewPage.checkPageKept();

    when.onTheProjectViewPage.selectTableRow(TABLES.STORIES, PLANNING.ADDED_STORY_REF);

    then.onTheProjectViewPage.checkChainHeader(
      PLANNING.ADDED_STORY_CHAIN,
      CHAIN.HEADER_LABELS,
    );
  },
);

/** Completing the current sprint makes the earlier Active one current again; the header and notice must re-read or they still name a closed sprint. */
opaTest(
  "completes the current sprint and hands the header back to the earlier one",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openActionDialog(
      ACTION_DIALOG.COMPLETE_BUTTON_ID,
      ACTION_DIALOG.COMPLETE,
    );
    when.onTheProjectViewPage.writeParameter(
      COMPLETION.FIELDS[0],
      COMPLETION.MERGE_COMMIT,
    );
    when.onTheProjectViewPage.writeParameter(COMPLETION.FIELDS[1], COMPLETION.TAG);
    when.onTheProjectViewPage.confirmActionDialog(ACTION_DIALOG.COMPLETE);
    when.onTheProjectViewPage.closeMessageDialog();

    then.onTheProjectViewPage.checkSprintName(PLANNING.PRIOR_SPRINT);
    then.onTheProjectViewPage.checkPriorSprintNotice(
      [PLANNING.PRIOR_SPRINT],
      [PLANNING.PLANNED_SPRINT],
    );
    then.onTheProjectViewPage.checkPageKept();

    then.iTeardownMyUIComponent();
  },
);
