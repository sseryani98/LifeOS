/// <reference types="qunit" />
import {
  ADDED_STORY,
  FRICEW_TYPE,
  MISSING_FIELDS,
  PAGE_DIALOG,
  PLANNING_FAILURE,
  PLANNING_ID,
  PLANNING_MESSAGE,
  PLANNING_NAME,
  PRIOR_SPRINT,
  SPRINT_STORIES,
  STORY_ID,
  STORY_TEXT,
} from "../data/constants";
import { flushPendingWork } from "../support/pageControllerFakes";
import {
  buildControlEvent,
  buildPlanningHarness,
  buildRowControl,
  buildServerRefusal,
  collectTexts,
} from "../support/planningControllerFakes";
import { buildRowsWithIds, buildSprintStories } from "../support/sprintPlanningFakes";

const state: { harness?: ReturnType<typeof buildPlanningHarness> } = {};

/**
 * Builds the harness, lets the page read settle, and presses one open button.
 * @param mode which planning button is pressed
 * @param options how the planning read and the writes answer
 * @returns the harness, with the dialog open
 */
const openPlanning = async (
  mode: string,
  options: Parameters<typeof buildPlanningHarness>[0] = {},
): Promise<ReturnType<typeof buildPlanningHarness>> => {
  const harness = buildPlanningHarness(options);
  state.harness = harness;
  await flushPendingWork();
  if (mode === PAGE_DIALOG.PLAN_MODE) harness.controller.onButtonPlanSprintPress();
  else harness.controller.onButtonAddStoryPress();
  await flushPendingWork();
  return harness;
};

/**
 * Reads the planning dialog's rows.
 * @param harness the planning harness
 * @returns the rows as the dialog's model holds them
 */
const readRows = (harness: ReturnType<typeof buildPlanningHarness>) =>
  harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).getProperty("/rows") as Array<{
    storyId: string;
    fricewType: string;
    shipsUi: boolean | null;
    duplicate?: boolean;
  }>;

/**
 * Reads the messages shown in a box or toast, as the messaging fake recorded them.
 * @param harness the planning harness
 * @param method the messaging method, or every one when omitted
 * @returns the recorded calls
 */
const readShown = (harness: ReturnType<typeof buildPlanningHarness>, method?: string) =>
  harness.shown.filter(call => method === undefined || call.method === method);

/**
 * Presses the planning dialog's Save.
 * @param harness the planning harness
 * @returns resolves once the save settled
 */
const pressSave = async (harness: ReturnType<typeof buildPlanningHarness>): Promise<void> => {
  harness.controller.onButtonSubmitSprintPlanningPress(buildControlEvent());
  await flushPendingWork();
};

QUnit.module("ProjectView planning dialog", hooks => {
  hooks.afterEach(() => {
    state.harness?.restore();
    state.harness = undefined;
  });

  QUnit.module("opening", () => {
    /** Plan Sprint is the custom dialog now; FE's generated one cannot hold several story rows. */
    QUnit.test("opens the planning fragment in Plan Sprint mode, not an FE action", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);

      assert.deepEqual(
        harness.opened.map(entry => [entry.fragment, entry.model]),
        [[PAGE_DIALOG.PLANNING_FRAGMENT, PAGE_DIALOG.PLANNING_MODEL]],
      );
      assert.strictEqual(harness.opened[0].data.mode, PAGE_DIALOG.PLAN_MODE);
      assert.strictEqual(readRows(harness).length, 1);
      assert.deepEqual(harness.actions, []);
    });

    /** The name and branch are pre-filled once from the current sprint, so the default is visible and editable on open. */
    QUnit.test("opens Plan Sprint on the next sprint's name and branch", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);

      assert.strictEqual(harness.opened[0].data.name, PLANNING_NAME.NEXT);
      assert.strictEqual(harness.opened[0].data.branch, PLANNING_NAME.NEXT_BRANCH);
    });

    /** With no Active sprint nothing is invented: the name opens empty and the branch at its prefix. */
    QUnit.test("opens Plan Sprint with a blank name when no sprint is current", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, {
        source: { currentInitiativeID: null, currentInitiativeName: null },
      });

      assert.strictEqual(harness.opened[0].data.name, "");
      assert.strictEqual(harness.opened[0].data.branch, PLANNING_NAME.BRANCH_PREFIX);
    });

    /** Add Story is the same dialog in its own mode, aimed at the current sprint; no FE parameter dialog opens. */
    QUnit.test("opens the planning fragment in Add Story mode on the current sprint", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.STORY_MODE);

      assert.deepEqual(
        harness.opened.map(entry => entry.fragment),
        [PAGE_DIALOG.PLANNING_FRAGMENT],
      );
      assert.strictEqual(harness.opened[0].data.mode, PAGE_DIALOG.STORY_MODE);
      assert.strictEqual(harness.opened[0].data.targetId, PLANNING_ID.CURRENT);
      assert.deepEqual(harness.actions, []);
    });

    /** The open-work notice is shown on open, from the snapshot read for this open. */
    QUnit.test("opens with the open work the planning read returned", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, {
        source: { priorSprintOpenWork: PRIOR_SPRINT.OPEN_WORK.map(item => ({ ...item })) },
      });

      assert.deepEqual(harness.opened[0].data.openWork, [...PRIOR_SPRINT.OPEN_WORK]);
    });

    /** A notice from an earlier open would name work another write has since closed, so every open reads again. */
    QUnit.test("reads the planning snapshot again on every open", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);

      harness.controller.onButtonAddStoryPress();
      await flushPendingWork();

      assert.strictEqual(harness.planningReads.count, 2);
    });

    /** A failed read must say so and open nothing; an unhandled rejection leaves Plan Sprint silent, a stale snapshot misnames open work. */
    QUnit.test("shows the read failure and opens no dialog when the planning read fails", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, { planningReadFails: true });

      assert.deepEqual(harness.opened, []);
      assert.deepEqual(readShown(harness), [
        { method: "showError", key: PAGE_DIALOG.READ_FAILED_KEY, args: [] },
      ]);
    });
  });

  QUnit.module("editing rows", () => {
    /** Add Row must append a blank row after the typed ones, never replace them. */
    QUnit.test("adds an empty row at the end", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);

      harness.controller.onButtonAddStoryRowPress(buildControlEvent());

      assert.strictEqual(readRows(harness).length, 2);
      assert.strictEqual(readRows(harness)[1].shipsUi, null);
    });

    /** The pre-fill runs once on open; adding a row after the name was edited must not put the derived branch back. */
    QUnit.test("keeps an edited name and the branch as they are while rows change", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/name", PLANNING_NAME.TYPED);

      harness.controller.onButtonAddStoryRowPress(buildControlEvent());

      assert.strictEqual(model.getProperty("/name"), PLANNING_NAME.TYPED);
      assert.strictEqual(model.getProperty("/branch"), PLANNING_NAME.NEXT_BRANCH);
    });

    /** Row order becomes story position at save, so removing the wrong row or reshuffling the rest misplans the sprint. */
    QUnit.test("removes the pressed row", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/rows", buildSprintStories());

      harness.controller.onButtonRemoveStoryRowPress(buildControlEvent(buildRowControl(model, 0)));

      assert.deepEqual(
        readRows(harness).map(row => row.storyId),
        SPRINT_STORIES.TYPED_ORDER.slice(1),
      );
    });

    /** Positions follow the final order at save, so dropping a row above another must reorder the rows. */
    QUnit.test("moves a dragged row onto the row it is dropped on", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/rows", buildSprintStories());

      harness.controller.onDragDropInfoDrop(
        buildControlEvent(
          {},
          {
            draggedControl: buildRowControl(model, 2),
            droppedControl: buildRowControl(model, 0),
            dropPosition: "Before",
          },
        ),
      );

      assert.deepEqual(
        readRows(harness).map(row => row.storyId),
        [...SPRINT_STORIES.LAST_MOVED_FIRST],
      );
    });

    /** A clash is between two rows; once one is removed the survivor is free, and a stale flag keeps it red for nothing. */
    QUnit.test("clears the clash flag of a row whose twin was removed", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/rows", buildRowsWithIds([STORY_ID.FREE_FORM, STORY_ID.FREE_ENHANCEMENT, STORY_ID.FREE_FORM]));
      harness.controller.onInputStoryIdLiveChange(
        buildControlEvent(buildRowControl(model, 2), { value: STORY_ID.FREE_FORM }),
      );

      harness.controller.onButtonRemoveStoryRowPress(buildControlEvent(buildRowControl(model, 0)));

      assert.deepEqual(readRows(harness).map(row => row.duplicate), [false, false]);
    });

    /** The later of two clashing rows carries the flag; a flag that rides along with a dragged row marks the first one instead. */
    QUnit.test("moves the clash flag to the later row after a drag", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/rows", buildRowsWithIds([STORY_ID.FREE_FORM, STORY_ID.FREE_ENHANCEMENT, STORY_ID.FREE_FORM]));
      harness.controller.onInputStoryIdLiveChange(
        buildControlEvent(buildRowControl(model, 2), { value: STORY_ID.FREE_FORM }),
      );

      harness.controller.onDragDropInfoDrop(
        buildControlEvent(
          {},
          {
            draggedControl: buildRowControl(model, 2),
            droppedControl: buildRowControl(model, 0),
            dropPosition: "Before",
          },
        ),
      );

      assert.deepEqual(readRows(harness).map(row => row.duplicate), [false, true, false]);
    });

    /** Add Story writes only the first row, so switching to it must drop the rest rather than leave them on screen unsent. */
    QUnit.test("keeps only the first row when switched to Add Story", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/rows", buildSprintStories());
      model.setProperty("/mode", PAGE_DIALOG.STORY_MODE);

      harness.controller.onSegmentedButtonModeSelectionChange(
        buildControlEvent(buildRowControl(model, 0), {
          item: { getKey: () => PAGE_DIALOG.STORY_MODE },
          key: PAGE_DIALOG.STORY_MODE,
        }),
      );

      assert.deepEqual(
        readRows(harness).map(row => row.storyId),
        [SPRINT_STORIES.TYPED_ORDER[0]],
      );
    });

    /** A story ID taken elsewhere must be flagged on its row as it is typed, before any save. */
    QUnit.test("flags a typed story ID that is already taken", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);

      harness.controller.onInputStoryIdLiveChange(
        buildControlEvent(buildRowControl(model, 0), { value: STORY_ID.TAKEN_IN_CURRENT }),
      );

      assert.strictEqual(readRows(harness)[0].storyId, STORY_ID.TAKEN_IN_CURRENT);
      assert.strictEqual(readRows(harness)[0].duplicate, true);
    });

    /** Clearing a clashing ID must clear its flag, or a corrected row still reads as taken. */
    QUnit.test("clears the flag once the typed ID is free", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      const row = buildRowControl(model, 0);
      harness.controller.onInputStoryIdLiveChange(buildControlEvent(row, { value: STORY_ID.TAKEN_IN_CURRENT }));

      harness.controller.onInputStoryIdLiveChange(buildControlEvent(row, { value: STORY_ID.FREE_FORM }));

      assert.notOk(readRows(harness)[0].duplicate);
    });

    /** Picking Form must tick Ships UI without a click, as an editable pre-fill. */
    QUnit.test("ticks Ships UI when a Form type is picked", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);

      harness.controller.onSelectFricewTypeChange(
        buildControlEvent(buildRowControl(model, 0), {
          selectedItem: { getKey: () => FRICEW_TYPE.FORM },
        }),
      );

      assert.strictEqual(readRows(harness)[0].fricewType, FRICEW_TYPE.FORM);
      assert.strictEqual(readRows(harness)[0].shipsUi, true);
    });
  });

  QUnit.module("saving", () => {
    /** Plan Sprint sends the sprint and every row in its final order; a clean save closes and names the sprint in a toast. */
    QUnit.test("plans the sprint with the dialog's rows, closes, and toasts the sprint's name", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/goal", STORY_TEXT.GOAL);
      model.setProperty("/rows", buildSprintStories().map(row => ({ ...row, duplicate: false })));

      await pressSave(harness);

      assert.deepEqual(harness.writes, [
        [
          "plan",
          {
            name: PLANNING_NAME.NEXT,
            goal: STORY_TEXT.GOAL,
            branch: PLANNING_NAME.NEXT_BRANCH,
            stories: buildSprintStories(),
          },
        ],
      ]);
      assert.ok(harness.closed.includes(PAGE_DIALOG.PLANNING_DIALOG_ID), "the dialog closed");
      assert.strictEqual(readShown(harness).length, 1, "one message, and it is the toast");
      assert.ok(
        readShown(harness, "showToast")[0]?.args.some(arg => arg.includes(PLANNING_NAME.NEXT)),
        "the toast names the sprint",
      );
    });

    /** Open work left behind is a consequence to read, so it shows as a Warning box, never as a plain confirmation. */
    QUnit.test("closes and shows the save's warning in a Warning box instead of the toast", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, { warnings: [PLANNING_MESSAGE.OPEN_WORK] });
      harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).setProperty("/rows/0", { ...ADDED_STORY });

      await pressSave(harness);

      const warnings = readShown(harness, "showWarning");
      assert.ok(harness.closed.includes(PAGE_DIALOG.PLANNING_DIALOG_ID), "the dialog closed");
      assert.strictEqual(warnings.length, 1);
      assert.ok(
        warnings[0].args.some(arg => arg.includes(PLANNING_MESSAGE.OPEN_WORK)),
        "the box names the consequence",
      );
      assert.deepEqual(readShown(harness, "showToast"), []);
    });

    /** Add Story writes the first row onto the picked sprint, and the toast names that sprint, not the current one. */
    QUnit.test("adds the story to the picked sprint and toasts that sprint's name", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.STORY_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/targetId", PLANNING_ID.PRIOR_ACTIVE);
      model.setProperty("/rows/0", { ...ADDED_STORY, duplicate: false });

      await pressSave(harness);

      assert.deepEqual(harness.writes, [["story", PLANNING_ID.PRIOR_ACTIVE, { ...ADDED_STORY }]]);
      assert.ok(harness.closed.includes(PAGE_DIALOG.PLANNING_DIALOG_ID), "the dialog closed");
      assert.ok(
        readShown(harness, "showToast")[0]?.args.some(arg => arg.includes(PLANNING_NAME.TARGET_NAME)),
        "the toast names the target sprint",
      );
    });

    /** With no target picked, Add Story must not send the story to a sprint key of "null"; it stays open naming the gap. */
    QUnit.test("sends nothing from Add Story when no target is picked", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.STORY_MODE);
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/targetId", null);
      model.setProperty("/rows/0", { ...ADDED_STORY, duplicate: false });

      await pressSave(harness);

      assert.deepEqual(harness.writes, []);
      assert.deepEqual(harness.closed, []);
    });

    /** Add Story with its only row removed has no story to send; sending stories[0] would post an empty body. */
    QUnit.test("sends nothing from Add Story when its row was removed", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.STORY_MODE);
      harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).setProperty("/rows", []);

      await pressSave(harness);

      assert.deepEqual(harness.writes, []);
      assert.deepEqual(harness.closed, []);
    });

    /** An unanswered row is named inline before anything is sent; a box or a send earns a vague refusal instead. */
    QUnit.test("names the missing row fields inline, sends nothing and keeps the dialog open", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);

      await pressSave(harness);

      const texts = collectTexts(harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).getData());
      assert.deepEqual(harness.writes, []);
      assert.deepEqual(harness.closed, []);
      assert.deepEqual(readShown(harness), [], "no message box opens");
      assert.ok(
        texts.some(text => text.includes(MISSING_FIELDS.ROW_KEY)),
        "the dialog names the row's missing fields",
      );
    });

    /** The live check is an aid; the server's duplicate refusal is the authority, so a flagged row is still sent. */
    QUnit.test("still sends a row the live check flagged", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);
      harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).setProperty("/rows/0", {
        ...ADDED_STORY,
        storyId: STORY_ID.TAKEN_IN_CURRENT,
        duplicate: true,
      });

      await pressSave(harness);

      assert.strictEqual(harness.writes.length, 1);
    });

    /** A refusal is read where the rows are; a box over the dialog hides them, and closing loses what was typed. */
    QUnit.test("shows a refusal inline and keeps the dialog open, with no message box", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, {
        refusal: new Error(PLANNING_FAILURE.STORY_DUPLICATE),
      });
      harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).setProperty("/rows/0", { ...ADDED_STORY });

      await pressSave(harness);

      const texts = collectTexts(harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).getData());
      assert.deepEqual(harness.closed, []);
      assert.deepEqual(readShown(harness), [], "no message box opens");
      assert.ok(
        texts.some(text => text.includes(PLANNING_FAILURE.STORY_DUPLICATE)),
        "the dialog shows the refusal",
      );
      assert.strictEqual(
        harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).getProperty(PAGE_DIALOG.BUSY),
        false,
        "Save is pressable again, so the corrected rows can be resent",
      );
    });

    /** The server aims its empty-plan refusal at the rows, which no control carries; marking it as a field would hide the strip and show the refusal nowhere. */
    QUnit.test("shows a refusal aimed at the story rows in the strip, marking no field", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, {
        refusal: buildServerRefusal(PLANNING_FAILURE.NO_STORIES, {
          message: PLANNING_FAILURE.NO_STORIES,
          target: PLANNING_FAILURE.STORIES_TARGET,
        }),
      });
      harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).setProperty("/rows/0", { ...ADDED_STORY });

      await pressSave(harness);

      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      assert.notOk(
        Object.values(model.getProperty("/fieldRefusals") as Record<string, string>).some(Boolean),
        "no field is marked",
      );
      assert.strictEqual(model.getProperty("/refusal"), PLANNING_FAILURE.NO_STORIES);
    });

    /** A refusal aimed at the branch marks the branch input; read against another dialog's fields it would land in the strip, away from the input to fix. */
    QUnit.test("marks the planning field a server refusal names", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, {
        refusal: buildServerRefusal(PLANNING_FAILURE.BRANCH_REQUIRED, {
          message: PLANNING_FAILURE.BRANCH_REQUIRED,
          target: PLANNING_FAILURE.BRANCH_TARGET,
        }),
      });
      harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).setProperty("/rows/0", { ...ADDED_STORY });

      await pressSave(harness);

      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      assert.strictEqual(
        model.getProperty(`/fieldRefusals/${PLANNING_FAILURE.BRANCH_TARGET}`),
        PLANNING_FAILURE.BRANCH_REQUIRED,
      );
      assert.strictEqual(model.getProperty("/refusal"), "", "the strip stays hidden");
    });

    /** A save that landed but failed its page re-read stands; shown as a refusal, a resend would plan the sprint twice. */
    QUnit.test("closes on the page's error, not an inline refusal, when the save landed but the re-read failed", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, {
        refusal: new Error(PLANNING_FAILURE.REFRESH_FAILED),
      });
      harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).setProperty("/rows/0", { ...ADDED_STORY });

      await pressSave(harness);

      assert.ok(harness.closed.includes(PAGE_DIALOG.PLANNING_DIALOG_ID), "the dialog closed");
      assert.deepEqual(readShown(harness), [
        { method: "showError", key: PLANNING_FAILURE.REFRESH_FAILED, args: [] },
      ]);
      assert.strictEqual(harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL).getProperty("/refusal"), "");
    });

    /** A second press while the write is in flight sends the sprint twice; Save is busy until the response. */
    QUnit.test("holds Save busy from the request until the response", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE, { hold: true });
      const model = harness.readDialogModel(PAGE_DIALOG.PLANNING_MODEL);
      model.setProperty("/rows/0", { ...ADDED_STORY });

      await pressSave(harness);
      const busyInFlight = model.getProperty(PAGE_DIALOG.BUSY) as unknown;
      harness.resolveWrite();
      await flushPendingWork();

      assert.strictEqual(busyInFlight, true);
      assert.strictEqual(model.getProperty(PAGE_DIALOG.BUSY), false);
    });

    /** Cancel writes nothing and closes the dialog. */
    QUnit.test("cancel closes the dialog without writing", async assert => {
      const harness = await openPlanning(PAGE_DIALOG.PLAN_MODE);

      harness.controller.onButtonCancelDialogPress(buildControlEvent());
      await flushPendingWork();

      assert.ok(harness.closed.includes(PAGE_DIALOG.PLANNING_DIALOG_ID));
      assert.deepEqual(harness.writes, []);
    });
  });
});
