/// <reference types="qunit" />
import Opa5 from "sap/ui/test/Opa5";
import opaTest from "sap/ui/test/opaQunit";

import {
  ACTION_DIALOG,
  ADD,
  CHAIN,
  COMPLETE,
  DIALOGS,
  FOCUS,
  HEADER_STATUS,
  NARRATIVE,
  PAGE,
  PLAN,
  REFUSED,
  REORDER,
  SEED_SPRINT,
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

QUnit.module("Project View — dialogs");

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

/** The notice moved into the dialog, so the page must not carry a second copy, and the dialog must read it fresh on open. */
opaTest(
  "keeps the open-work notice off the page and shows it in the planning dialog",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    then.onTheProjectViewPage.checkNoPageNotice();

    when.onTheProjectViewPage.openPlanningDialog(DIALOGS.PLAN_SPRINT_BUTTON_ID);

    then.onTheProjectViewPage.checkPlanningNotice(SEED_SPRINT.OPEN_STORY, SEED_SPRINT.NAME);

    when.onTheProjectViewPage.cancelPlanning();

    then.onTheProjectViewPage.checkPlanningOpen(false);
  },
);

/** A clash is flagged as typed, and an incomplete row is named inline with nothing sent, so no box hides the dialog the user must fix. */
opaTest(
  "flags a taken story ID as typed and refuses an incomplete row inline",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openPlanningDialog(DIALOGS.PLAN_SPRINT_BUTTON_ID);

    then.onTheProjectViewPage.checkShipsUiUnset(0);

    when.onTheProjectViewPage.writeStoryId(0, SEED_SPRINT.TAKEN_STORY_ID);

    then.onTheProjectViewPage.checkStoryIdTaken(0);

    when.onTheProjectViewPage.clearStoryId(0);
    when.onTheProjectViewPage.countRequests();
    when.onTheProjectViewPage.submitPlanning();

    then.onTheProjectViewPage.checkPlanningRefused(REFUSED.ROW_MISSING);
    then.onTheProjectViewPage.checkPlanningOpen(true);
    then.onTheProjectViewPage.checkNoRequestSent();
    then.onTheProjectViewPage.checkNoMessageBox();

    when.onTheProjectViewPage.cancelPlanning();

    then.onTheProjectViewPage.checkPlanningOpen(false);
  },
);

/** The server's refusal must mark the input to fix, in its own words; read in any other shape it lands unmarked, and the sprint must stay Active. */
opaTest(
  "marks the merge commit input with the server's refusal and keeps the sprint Active",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openCompletionDialog();
    when.onTheProjectViewPage.writeCompletion(COMPLETE.BLANK_MERGE_COMMIT, COMPLETE.TAG);
    when.onTheProjectViewPage.confirmCompletion();

    then.onTheProjectViewPage.checkMergeCommitRefused(COMPLETE.MERGE_COMMIT_REFUSED);
    then.onTheProjectViewPage.checkCompletionOpen(true);
    then.onTheProjectViewPage.checkNoMessageBox();

    when.onTheProjectViewPage.cancelCompletion();

    then.onTheProjectViewPage.checkCompletionOpen(false);
    then.onTheProjectViewPage.checkSprintName(SEED_SPRINT.NAME);
  },
);

/** The open work is named before anything is written, and Cancel must leave the sprint Active or the seed's sprint closes unasked. */
opaTest(
  "warns of the open story before completing and cancels with the sprint unchanged",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openCompletionDialog();

    then.onTheProjectViewPage.checkCompletionWarning([SEED_SPRINT.OPEN_STORY]);

    when.onTheProjectViewPage.cancelCompletion();

    then.onTheProjectViewPage.checkCompletionOpen(false);
    then.onTheProjectViewPage.checkSprintName(SEED_SPRINT.NAME);
    then.onTheProjectViewPage.checkFieldStatus(HEADER_STATUS.SPRINT.id, [
      HEADER_STATUS.SPRINT.cell,
    ]);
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

/** Story mode writes one row onto the picked sprint; the stories, the log and the Complete Sprint warning must re-read in place, with no generated dialog. */
opaTest(
  "adds a story to the current sprint and lists it after the sprint's last",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openCompletionDialog();

    then.onTheProjectViewPage.checkCompletionWarning([SEED_SPRINT.OPEN_STORY]);

    when.onTheProjectViewPage.cancelCompletion();
    when.onTheProjectViewPage.openPlanningDialog(DIALOGS.ADD_STORY_BUTTON_ID);

    then.onTheProjectViewPage.checkPlanningTarget(ADD.MODE, SEED_SPRINT.NAME);
    then.onTheProjectViewPage.checkPlanningRows(1);
    then.onTheProjectViewPage.checkPlanningNoticeHidden();
    then.onTheProjectViewPage.checkRowRemovalHidden(0);

    when.onTheProjectViewPage.writeStoryRow(0, ADD.ROW);

    then.onTheProjectViewPage.checkShipsUiTicked(0);

    when.onTheProjectViewPage.submitPlanning();

    then.onTheProjectViewPage.checkPlanningOpen(false);
    then.onTheProjectViewPage.checkToast(ADD.TOAST);
    then.onTheProjectViewPage.checkNoActionDialogs(ACTION_DIALOG.RETIRED);
    then.onTheProjectViewPage.checkStoriesInOrder(
      [SEED_SPRINT.LAST_STORY, ADD.STORY],
      SEED_SPRINT.NAME,
    );
    then.onTheProjectViewPage.checkTableRowCount(TABLES.STORIES, ADD.STORIES_AFTER);
    then.onTheProjectViewPage.checkActivityCount(ADD.ACTIVITY_KIND, 1);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.ACTIVITIES, ADD.ACTIVITIES_AFTER);
    then.onTheProjectViewPage.checkPageKept();

    when.onTheProjectViewPage.openCompletionDialog();

    then.onTheProjectViewPage.checkCompletionWarning([SEED_SPRINT.OPEN_STORY, ADD.STORY]);

    when.onTheProjectViewPage.cancelCompletion();
  },
);

/** Planning over open work warns but succeeds; the header, the stories, the log and the Complete Sprint warning must all re-read without a reload. */
opaTest(
  "plans a sprint of three stories and warns of the sprint still open",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openCompletionDialog();

    then.onTheProjectViewPage.checkCompletionWarning([SEED_SPRINT.OPEN_STORY]);

    when.onTheProjectViewPage.cancelCompletion();
    when.onTheProjectViewPage.openPlanningDialog(DIALOGS.PLAN_SPRINT_BUTTON_ID);

    then.onTheProjectViewPage.checkPlanningDialog(PLAN.MODE, PLAN.NAME, PLAN.BRANCH);

    when.onTheProjectViewPage.addStoryRow();
    when.onTheProjectViewPage.addStoryRow();

    then.onTheProjectViewPage.checkPlanningRows(PLAN.ROWS.length);

    PLAN.ROWS.forEach((row, index) => {
      when.onTheProjectViewPage.writeStoryRow(index, row);
    });

    then.onTheProjectViewPage.checkShipsUiTicked(PLAN.SELF_TICKED_ROW);

    when.onTheProjectViewPage.submitPlanning();

    then.onTheProjectViewPage.checkPlanningOpen(false);
    then.onTheProjectViewPage.checkWarningBox([
      SEED_SPRINT.NAME,
      SEED_SPRINT.OPEN_STORY,
      PLAN.NAME,
    ]);

    when.onTheProjectViewPage.closeMessageDialog();

    then.onTheProjectViewPage.checkSprintName(PLAN.NAME);
    then.onTheProjectViewPage.checkStoriesInOrder(PLAN.STORIES, PLAN.NAME);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.STORIES, PLAN.STORIES_AFTER);
    then.onTheProjectViewPage.checkActivityCount(PLAN.ACTIVITY_KIND, 1);
    then.onTheProjectViewPage.checkTableRowCount(TABLES.ACTIVITIES, PLAN.ACTIVITIES_AFTER);
    then.onTheProjectViewPage.checkNoActionDialogs(ACTION_DIALOG.RETIRED);
    then.onTheProjectViewPage.checkPageKept();

    when.onTheProjectViewPage.openCompletionDialog();

    then.onTheProjectViewPage.checkCompletionWarning(PLAN.STORIES);
    then.onTheProjectViewPage.checkCompletionWarningOmits(SEED_SPRINT.OPEN_STORY);

    when.onTheProjectViewPage.cancelCompletion();
  },
);

/** Positions follow the rows' order at Save, so a row dragged to the top is stored first; the drop handler and the save carry it. */
opaTest(
  "stores a planned sprint's stories in the order the rows were dragged to",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openPlanningDialog(DIALOGS.PLAN_SPRINT_BUTTON_ID);
    when.onTheProjectViewPage.addStoryRow();
    when.onTheProjectViewPage.addStoryRow();
    REORDER.ROWS.forEach((row, index) => {
      when.onTheProjectViewPage.writeStoryRow(index, row);
    });
    when.onTheProjectViewPage.moveStoryRow(REORDER.FROM_ROW, REORDER.TO_ROW);
    when.onTheProjectViewPage.submitPlanning();
    when.onTheProjectViewPage.closeMessageDialog();

    then.onTheProjectViewPage.checkSprintName(REORDER.NAME);
    then.onTheProjectViewPage.checkStoriesStored(REORDER.NAME, REORDER.STORED);
  },
);

/** The header shows the latest Active sprint, so completing it must hand the header back to the one before, closed on a toast and no box. */
opaTest(
  "completes the later sprints and hands the header back to the earlier one",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    for (const step of COMPLETE.HAND_BACK) {
      when.onTheProjectViewPage.openCompletionDialog();
      when.onTheProjectViewPage.writeCompletion(step.mergeCommit, step.tag);
      when.onTheProjectViewPage.confirmCompletion();

      then.onTheProjectViewPage.checkCompletionOpen(false);
      then.onTheProjectViewPage.checkSprintName(step.current);
      then.onTheProjectViewPage.checkNoMessageBox();
    }
  },
);

/** Completing over open work closes on a toast, and its warning is dropped from the messages so no later save shows it again. */
opaTest(
  "completes the sprint with open work and never shows its warning again",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openCompletionDialog();

    then.onTheProjectViewPage.checkCompletionWarning([SEED_SPRINT.OPEN_STORY]);

    when.onTheProjectViewPage.writeCompletion(COMPLETE.MERGE_COMMIT, COMPLETE.TAG);
    when.onTheProjectViewPage.confirmCompletion();

    then.onTheProjectViewPage.checkCompletionOpen(false);
    then.onTheProjectViewPage.checkToast(COMPLETE.TOAST);
    then.onTheProjectViewPage.checkNoMessageBox();
    then.onTheProjectViewPage.checkSprintName(COMPLETE.NO_SPRINT_NAME);
    then.onTheProjectViewPage.checkMessageNotKept(COMPLETE.INCOMPLETE_WORK);
    then.onTheProjectViewPage.checkPageKept();

    when.onTheProjectViewPage.openPlanningDialog(DIALOGS.PLAN_SPRINT_BUTTON_ID);

    then.onTheProjectViewPage.checkPlanningDialog(
      PLAN.MODE,
      COMPLETE.NO_SPRINT_NAME,
      COMPLETE.NO_SPRINT_BRANCH,
    );

    when.onTheProjectViewPage.writeSprint(COMPLETE.NEXT_NAME, COMPLETE.NEXT_BRANCH);
    when.onTheProjectViewPage.writeStoryRow(0, COMPLETE.NEXT_ROW);
    when.onTheProjectViewPage.submitPlanning();

    then.onTheProjectViewPage.checkPlanningOpen(false);
    then.onTheProjectViewPage.checkToast(COMPLETE.NEXT_TOAST);
    then.onTheProjectViewPage.checkNoMessageBox();
    then.onTheProjectViewPage.checkMessageNotKept(COMPLETE.INCOMPLETE_WORK);
    then.onTheProjectViewPage.checkSprintName(COMPLETE.NEXT_NAME);

    then.iTeardownMyUIComponent();
  },
);
