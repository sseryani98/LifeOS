/// <reference types="qunit" />
import Opa5 from "sap/ui/test/Opa5";
import opaTest from "sap/ui/test/opaQunit";

import {
  COMPLETIONS_COLUMNS,
  JOURNEY_CHAIN,
  JOURNEY_COMPLETION,
  JOURNEY_FOCUS,
  JOURNEY_NARRATIVE,
  JOURNEY_PAGE,
  JOURNEY_PLANNING,
  JOURNEY_SEED,
  NEXT_ACTION_ATTRIBUTES,
  NEXT_ACTION_LABELS,
  QUEUE_COLUMNS,
  SPRINT_STORIES,
} from "../data/constants";
import type { JourneyThen, JourneyWhen } from "../support/types";
import "./pages/ProjectView";

Opa5.extendConfig({ autoWait: true, timeout: 60 });

QUnit.module("Project View — page contract");

/** The page is launched as its own component, never through another module's shell, and must bind to the store's one workspace. */
opaTest(
  "binds the page to the workspace the store holds",
  (given: Opa5, _when: unknown, then: JourneyThen) => {
    given.iStartMyUIComponent({
      componentConfig: { name: JOURNEY_PAGE.COMPONENT, manifest: true },
      timeout: 120,
    });

    then.onTheProjectViewPage.checkWorkspaceTitle(JOURNEY_SEED.WORKSPACE_NAME);
    then.onTheProjectViewPage.checkReadSucceeded();
  },
);

/** The card's status, kind and tier lines are formatter output; a formatter that cannot reach the i18n bundle leaves them blank. */
opaTest(
  "labels the next action's status, kind and tier",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkNextActionLabels(
      NEXT_ACTION_LABELS.STATUS,
      NEXT_ACTION_LABELS.KIND,
      NEXT_ACTION_LABELS.TIER,
    );
  },
);

/** The card's Stage and Driver lines must read as the queue's columns do, or one stage carries two names on one page. */
opaTest(
  "titles the next action's stage and driver as the queue does",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkNextActionAttributes(
      NEXT_ACTION_ATTRIBUTES.STAGE_TITLE,
      NEXT_ACTION_ATTRIBUTES.STAGE_TEXT,
      NEXT_ACTION_ATTRIBUTES.DRIVER_TITLE,
    );
  },
);

/** The queue's LineItem and the view's status, kind and blocker columns are the page's declaration; a dropped one is a silent contract break. */
opaTest(
  "shows the open task queue with its declared columns",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkTableColumns(
      JOURNEY_PAGE.QUEUE_TABLE_HEADER,
      QUEUE_COLUMNS,
    );
    then.onTheProjectViewPage.checkTableRowCount(
      JOURNEY_PAGE.QUEUE_TABLE_ID,
      JOURNEY_SEED.QUEUE_ROWS,
    );
  },
);

/** The status and kind cells are the view's own column templates; a formatter that throws inside the table renders them blank. */
opaTest(
  "labels every queue row's status, kind and blocker",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkTableCellTexts(
      JOURNEY_PAGE.QUEUE_TABLE_HEADER,
      JOURNEY_SEED.QUEUE_CELL_TEXTS,
    );
  },
);

/** Recommended and Required differ in hue alone unless the kind cell carries the hint icon, which fails the never-by-colour-alone rule. */
opaTest(
  "marks every queue row's status and a Recommended kind with an icon",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkTableCellIcons(
      JOURNEY_PAGE.QUEUE_TABLE_HEADER,
      JOURNEY_SEED.QUEUE_CELL_ICONS,
    );
  },
);

/** The recently completed table renders its LineItem off the workspace binding; a broken navigation path shows headers over no rows. */
opaTest(
  "shows the recently completed table with its declared columns and rows",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkTableColumns(
      JOURNEY_PAGE.COMPLETIONS_TABLE_HEADER,
      COMPLETIONS_COLUMNS,
    );
    then.onTheProjectViewPage.checkTableRowCount(
      JOURNEY_PAGE.COMPLETIONS_TABLE_ID,
      JOURNEY_SEED.COMPLETED_ROWS,
    );
  },
);

QUnit.module("Project View — chain");

/** The chain must agree with the next-action card on the same page. */
opaTest(
  "opens the chain on the next action's story with every story on offer",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkChainStory(
      JOURNEY_CHAIN.RESUMED.storyRef,
      JOURNEY_CHAIN.STORIES,
    );
    then.onTheProjectViewPage.checkChainReadWhole(JOURNEY_CHAIN.STAGES_PER_STORY);
  },
);

/** A derived status would claim a state nobody recorded. */
opaTest(
  "states the story's facts and stage count, and no derived status",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkChainHeader(
      JOURNEY_CHAIN.RESUMED,
      JOURNEY_CHAIN.HEADER_TITLES,
    );
  },
);

/** A step has no command of its own, only its stage carries the driver. */
opaTest(
  "lists the stages in position order with workflow steps under the build stage only",
  (_given: Opa5, _when: unknown, then: JourneyThen) => {
    then.onTheProjectViewPage.checkChainTaskRows(JOURNEY_CHAIN.RESUMED_TASK_ROWS);
    then.onTheProjectViewPage.checkChainSubtaskRows(
      JOURNEY_CHAIN.RESUMED_SUBTASK_ROWS,
    );
  },
);

/** No stage means never recorded, not skipped or pending work. */
opaTest(
  "shows the never-recorded state for a picked story with no stage",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.selectChainStory(JOURNEY_CHAIN.CHAINLESS.storyRef);

    then.onTheProjectViewPage.checkChainStory(
      JOURNEY_CHAIN.CHAINLESS.storyRef,
      JOURNEY_CHAIN.STORIES,
    );
    then.onTheProjectViewPage.checkChainNeverRecorded();
    then.onTheProjectViewPage.checkChainHeader(
      JOURNEY_CHAIN.CHAINLESS,
      JOURNEY_CHAIN.HEADER_TITLES,
    );
  },
);

QUnit.module("Project View — header dialogs");

/** The completion dialog reads its warning off the page's row, and Cancel must close it unwritten or the seed's sprint would close. */
opaTest(
  "warns of the open story on completion and cancels with the sprint unchanged",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openCompletionDialog();

    then.onTheProjectViewPage.checkCompletionWarning(
      JOURNEY_COMPLETION.INCOMPLETE_WARNING,
    );

    when.onTheProjectViewPage.cancelCompletion();

    then.onTheProjectViewPage.checkCompletionDialogClosed();
    then.onTheProjectViewPage.checkSprintUnchanged(
      JOURNEY_COMPLETION.SPRINT_NAME,
      JOURNEY_COMPLETION.SPRINT_STATUS,
    );
  },
);

/** The dialog's kind and text bindings feed the write and a landed write closes it; a drifted id or binding leaves it open or stores nothing. */
opaTest(
  "stores a narrative entry of the picked kind and closes its dialog",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    when.onTheProjectViewPage.openNarrativeEntryDialog();
    when.onTheProjectViewPage.selectNarrativeKind(JOURNEY_NARRATIVE.KIND);
    when.onTheProjectViewPage.writeNarrativeText(JOURNEY_NARRATIVE.TEXT);
    when.onTheProjectViewPage.saveNarrativeEntry();

    then.onTheProjectViewPage.checkNarrativeEntryStored(
      JOURNEY_NARRATIVE.KIND,
      JOURNEY_NARRATIVE.TEXT,
    );
  },
);

QUnit.module("Project View — Current Focus");

/** A focus never set reads as an empty state, not a blank; once saved, the re-read page must carry the text and the date of this save. */
opaTest(
  "turns the Current Focus empty state into the saved text and its change date",
  (_given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    const savedAfter =
      Math.floor(Date.now() / JOURNEY_FOCUS.DATE_PRECISION_MS) *
      JOURNEY_FOCUS.DATE_PRECISION_MS;

    then.onTheProjectViewPage.checkFocusEmpty();

    when.onTheProjectViewPage.writeFocusText(JOURNEY_FOCUS.SAVED_TEXT);
    when.onTheProjectViewPage.saveFocus();

    then.onTheProjectViewPage.checkFocusSaved(
      JOURNEY_FOCUS.SAVED_TEXT,
      savedAfter,
    );

    then.iTeardownMyUIComponent();
  },
);

QUnit.module("Project View — sprint planning");

/** Positions follow the rows' order at save, so a row dragged to the top must be stored first; the dialog's row bindings, drop handler and Submit carry it. */
opaTest(
  "stores a planned sprint's stories in the order the rows were dragged to",
  (given: Opa5, when: JourneyWhen, then: JourneyThen) => {
    given.iStartMyUIComponent({
      componentConfig: { name: JOURNEY_PAGE.COMPONENT, manifest: true },
      timeout: 120,
    });

    when.onTheProjectViewPage.openSprintPlanningDialog();
    when.onTheProjectViewPage.writeSprintHeader(
      JOURNEY_PLANNING.SPRINT_NAME,
      JOURNEY_PLANNING.BRANCH,
    );
    when.onTheProjectViewPage.addStoryRow();
    when.onTheProjectViewPage.addStoryRow();
    SPRINT_STORIES.ROWS.forEach((row, index) => {
      when.onTheProjectViewPage.writeStoryRow(index, row);
    });
    when.onTheProjectViewPage.moveStoryRow(2, 0);
    when.onTheProjectViewPage.saveSprintPlanning();
    when.onTheProjectViewPage.closeWarning();

    then.onTheProjectViewPage.checkSprintStoriesStored(
      JOURNEY_PLANNING.SPRINT_NAME,
      SPRINT_STORIES.LAST_MOVED_FIRST,
    );

    then.iTeardownMyUIComponent();
  },
);
