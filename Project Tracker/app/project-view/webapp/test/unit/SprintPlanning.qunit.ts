/// <reference types="qunit" />
import { SPRINT_PLANNING } from "com/lifeos/projecttracker/projectview/model/constants";

import {
  FRICEW_TYPE,
  MISSING_FIELDS,
  PLANNING_ID,
  PLANNING_NAME,
  PRIOR_SPRINT,
  SPRINT_STORIES,
  STORY_ID,
  STORY_TEXT,
} from "../data/constants";
import {
  buildForm,
  readFixtureText,
  buildRowsWithIds,
  buildSprintStories,
} from "../support/sprintPlanningFakes";

/**
 * Reads the story IDs of rows or payload entries, in order.
 * @param rows the rows or payload entries
 * @returns their story IDs
 */
const readStoryIds = (rows: { storyId: string }[]): string[] =>
  rows.map(row => row.storyId);

QUnit.module("SprintPlanningForm", () => {
  QUnit.module("pre-fills", () => {
    /** The next sprint's name follows the current one; a blank name makes Sandro retype what the page already knows. */
    QUnit.test(
      "names the next sprint by incrementing the current sprint's name",
      assert => {
        const form = buildForm();

        const defaults = form.buildPlanSprintDefaults();

        assert.strictEqual(defaults.name, PLANNING_NAME.NEXT);
      },
    );

    /** The branch is pre-filled as sprint/ plus the sprint name, never derived later, so it is visible and editable from the start. */
    QUnit.test("pre-fills the branch from the pre-filled name", assert => {
      const form = buildForm();

      const defaults = form.buildPlanSprintDefaults();

      assert.strictEqual(defaults.branch, PLANNING_NAME.NEXT_BRANCH);
    });

    /** A character increment turns the ninth sprint into "W1-S:"; the sprint number is a number. */
    QUnit.test(
      "increments the sprint number as a number, not a character",
      assert => {
        const form = buildForm({ currentInitiativeName: PLANNING_NAME.NINTH });

        const defaults = form.buildPlanSprintDefaults();

        assert.strictEqual(defaults.name, PLANNING_NAME.TENTH);
        assert.strictEqual(defaults.branch, PLANNING_NAME.TENTH_BRANCH);
      },
    );

    /** With no current sprint there is nothing to increment; an invented "null" name would reach the save unnoticed. */
    QUnit.test(
      "starts the name blank and the branch at its prefix when no sprint is current",
      assert => {
        const form = buildForm({ currentInitiativeName: null });

        const defaults = form.buildPlanSprintDefaults();

        assert.strictEqual(defaults.name, "");
        assert.strictEqual(defaults.branch, "sprint/");
      },
    );

    /** The dialog's open-work notice lists what the page read; dropped here, the notice never shows on open. */
    QUnit.test(
      "opens with the open work an earlier sprint still holds",
      assert => {
        const form = buildForm({
          priorSprintOpenWork: PRIOR_SPRINT.OPEN_WORK.map(item => ({
            ...item,
          })),
        });

        const data = form.buildDialogData("plan");

        assert.deepEqual(data.openWork, [...PRIOR_SPRINT.OPEN_WORK]);
      },
    );

    /** A page with no open work must still hand the notice a list, or its length check errors in the binding. */
    QUnit.test(
      "opens with an empty open-work list when the page holds none",
      assert => {
        const form = buildForm();

        const data = form.buildDialogData("plan");

        assert.deepEqual(data.openWork, []);
      },
    );

    /** Add Story's target starts on the current sprint, the one a story is almost always added to. */
    QUnit.test("targets Add Story at the current sprint by default", assert => {
      const form = buildForm();

      assert.strictEqual(form.findDefaultTargetId(), PLANNING_ID.CURRENT);
    });
  });

  QUnit.module("Add Story targets", () => {
    /** A story added to a Complete sprint reopens closed work, so only Active sprints are offered, every one of them. */
    QUnit.test("offers every Active sprint and no Complete one", assert => {
      const form = buildForm();

      const offered = form
        .listTargetInitiatives()
        .map(initiative => initiative.ID);

      assert.deepEqual(
        [...offered].sort(),
        [PLANNING_ID.PRIOR_ACTIVE, PLANNING_ID.CURRENT].sort(),
      );
      assert.notOk(
        offered.includes(PLANNING_ID.COMPLETE),
        "the Complete sprint is not offered",
      );
    });
  });

  QUnit.module("story rows and Ships UI", () => {
    /** Ships UI has no default: an untouched row must carry null, which the server refuses, rather than a false it would accept. */
    QUnit.test("starts a new row with Ships UI unset", assert => {
      const form = buildForm();

      const row = form.buildStoryRow();

      assert.strictEqual(row.shipsUi, null);
    });

    /** Form and Report stories usually ship a page, so picking either ticks Ships UI as a visible pre-fill. */
    QUnit.test("ticks Ships UI when a row is typed Form or Report", assert => {
      const form = buildForm();

      for (const type of [FRICEW_TYPE.FORM, FRICEW_TYPE.REPORT]) {
        const row = form.applyFricewType(form.buildStoryRow(), type);

        assert.strictEqual(row.fricewType, type);
        assert.strictEqual(row.shipsUi, true, `${type} ticks Ships UI`);
      }
    });

    /** The type prefix is not a rule: any other type must leave Ships UI unset for Sandro to decide, never default it to false. */
    QUnit.test("leaves Ships UI unset for the other four types", assert => {
      const form = buildForm();

      for (const type of [
        FRICEW_TYPE.INTERFACE,
        FRICEW_TYPE.CONVERSION,
        FRICEW_TYPE.ENHANCEMENT,
        FRICEW_TYPE.WORKFLOW,
      ]) {
        const row = form.applyFricewType(form.buildStoryRow(), type);

        assert.strictEqual(row.fricewType, type);
        assert.strictEqual(row.shipsUi, null, `${type} leaves Ships UI unset`);
      }
    });

    /** Re-picking a type must keep a tick the user cleared; resetting it to null makes the server refuse the row. */
    QUnit.test(
      "keeps a cleared tick when the type is changed to a non-UI type",
      assert => {
        const form = buildForm();
        const row = form.applyFricewType(
          form.buildStoryRow(),
          FRICEW_TYPE.FORM,
        );
        row.shipsUi = false;

        form.applyFricewType(row, FRICEW_TYPE.INTERFACE);

        assert.strictEqual(row.shipsUi, false);
      },
    );

    /** The save sends a row's four story fields and nothing else; positions and dialog state are not the action's input. */
    QUnit.test(
      "builds a typed row into exactly the four story fields",
      assert => {
        const form = buildForm();
        const row = form.buildStoryRow();
        Object.assign(row, {
          storyId: STORY_ID.FREE_FORM,
          description: STORY_TEXT.DESCRIPTION,
        });

        const stories = form.buildStories([
          form.applyFricewType(row, FRICEW_TYPE.FORM),
        ]);

        assert.deepEqual(stories, [
          {
            storyId: STORY_ID.FREE_FORM,
            fricewType: FRICEW_TYPE.FORM,
            description: STORY_TEXT.DESCRIPTION,
            shipsUi: true,
          },
        ]);
      },
    );

    /** The tick is a pre-fill, not a derivation: a cleared tick on a Form row must reach the server as false. */
    QUnit.test(
      "sends a cleared Form tick as false, not re-derived from the type",
      assert => {
        const form = buildForm();
        const row = form.applyFricewType(
          form.buildStoryRow(),
          FRICEW_TYPE.FORM,
        );
        Object.assign(row, {
          storyId: STORY_ID.FREE_FORM,
          description: STORY_TEXT.DESCRIPTION,
          shipsUi: false,
        });

        const [story] = form.buildStories([row]);

        assert.strictEqual(story.shipsUi, false);
      },
    );

    /** Coercing an untouched Ships UI to false would let the Form path skip the server's mandatory check. */
    QUnit.test("sends an untouched Ships UI as null, not false", assert => {
      const form = buildForm();
      const row = form.applyFricewType(
        form.buildStoryRow(),
        FRICEW_TYPE.INTERFACE,
      );
      Object.assign(row, {
        storyId: STORY_ID.FREE_ENHANCEMENT,
        description: STORY_TEXT.DESCRIPTION,
      });

      const [story] = form.buildStories([row]);

      assert.strictEqual(story.shipsUi, null);
    });
  });

  QUnit.module("mode switch", () => {
    /** Add Story sends one story, so rows past the first would sit on screen and silently never be written. */
    QUnit.test(
      "keeps only the first row when switched to Add Story",
      assert => {
        const form = buildForm();

        const rows = form.filterRowsForMode(buildSprintStories(), "story");

        assert.deepEqual(readStoryIds(rows), [SPRINT_STORIES.TYPED_ORDER[0]]);
      },
    );

    /** Switching back to Plan Sprint must not drop anything the user typed. */
    QUnit.test("keeps every row when switched to Plan Sprint", assert => {
      const form = buildForm();

      const rows = form.filterRowsForMode(buildSprintStories(), "plan");

      assert.deepEqual(readStoryIds(rows), [...SPRINT_STORIES.TYPED_ORDER]);
    });
  });

  QUnit.module("reordering", () => {
    /** Positions are taken from the order at save, so a row moved to the top must be sent first. */
    QUnit.test("sends a row moved to the top first", assert => {
      const form = buildForm();
      const rows = buildSprintStories();

      const stories = form.buildStories(form.moveRow(rows, 2, 0));

      assert.deepEqual(readStoryIds(stories), [
        ...SPRINT_STORIES.LAST_MOVED_FIRST,
      ]);
    });

    /** A move down must shift the rows between up by one, or two stories trade places instead. */
    QUnit.test("sends a row moved to the bottom last", assert => {
      const form = buildForm();
      const rows = buildSprintStories();

      const stories = form.buildStories(form.moveRow(rows, 0, 2));

      assert.deepEqual(readStoryIds(stories), [
        ...SPRINT_STORIES.FIRST_MOVED_LAST,
      ]);
    });

    /** With no move, the typed order is the order at save. */
    QUnit.test("sends unmoved rows in the order they were typed", assert => {
      const form = buildForm();

      const stories = form.buildStories(buildSprintStories());

      assert.deepEqual(readStoryIds(stories), [...SPRINT_STORIES.TYPED_ORDER]);
    });
  });

  QUnit.module("live duplicate check", () => {
    /** The row that repeats an ID is the one that caused the clash; flagging the first row points at the wrong entry. */
    QUnit.test("flags the later of two rows typed with one ID", assert => {
      const form = buildForm();
      const rows = buildRowsWithIds([
        STORY_ID.FREE_FORM,
        STORY_ID.FREE_ENHANCEMENT,
        STORY_ID.FREE_FORM,
      ]);

      assert.deepEqual(form.findDuplicateRows(rows), [2]);
    });

    /** A story ID is unique across the workspace, so one already on the current sprint is taken. */
    QUnit.test(
      "flags a row whose ID is already on the current sprint",
      assert => {
        const form = buildForm();
        const rows = buildRowsWithIds([
          STORY_ID.FREE_FORM,
          STORY_ID.TAKEN_IN_CURRENT,
        ]);

        assert.deepEqual(form.findDuplicateRows(rows), [1]);
      },
    );

    /** Uniqueness spans every sprint, closed ones included; checking only Active sprints lets a clash through to the save. */
    QUnit.test("flags a row whose ID is held by a Complete sprint", assert => {
      const form = buildForm();
      const rows = buildRowsWithIds([STORY_ID.TAKEN_IN_COMPLETE]);

      assert.deepEqual(form.findDuplicateRows(rows), [0]);
    });

    /** Free, distinct IDs must raise nothing, or the aid cries wolf on a valid sprint. */
    QUnit.test("flags nothing when every ID is free and distinct", assert => {
      const form = buildForm();

      assert.deepEqual(form.findDuplicateRows(buildSprintStories()), []);
    });

    /** A blank ID is not yet a story ID; two fresh rows must not read as a clash before anything is typed. */
    QUnit.test(
      "does not flag blank rows as duplicates of each other",
      assert => {
        const form = buildForm();
        const rows = buildRowsWithIds(["", ""]);

        assert.deepEqual(form.findDuplicateRows(rows), []);
      },
    );
  });

  QUnit.module("missing fields", () => {
    /** An untouched Ships UI looks unticked; unless the row and field are named, Sandro reads the refusal as a server fault. */
    QUnit.test("names the row and each unanswered field", assert => {
      const form = buildForm();
      const data = form.buildDialogData(SPRINT_PLANNING.MODE.PLAN);
      data.rows = [
        ...buildSprintStories().slice(0, 1),
        { ...MISSING_FIELDS.UNANSWERED_ROW },
      ];

      assert.strictEqual(
        form.formatMissingFields(data, readFixtureText),
        MISSING_FIELDS.EXPECTED_UNANSWERED,
      );
    });

    /** A blank name or branch is refused by the server too; naming them up front saves a round trip. */
    QUnit.test(
      "names a blank sprint name and branch in Plan Sprint mode",
      assert => {
        const form = buildForm();
        const data = {
          ...form.buildDialogData(SPRINT_PLANNING.MODE.PLAN),
          name: " ",
          branch: "",
          rows: buildSprintStories(),
        };

        assert.strictEqual(
          form.formatMissingFields(data, readFixtureText),
          MISSING_FIELDS.EXPECTED_BLANK_SPRINT,
        );
      },
    );

    /** Add Story sends no sprint facts, so a blank name there must not block the save. */
    QUnit.test("ignores the sprint fields in Add Story mode", assert => {
      const form = buildForm();
      const data = {
        ...form.buildDialogData(SPRINT_PLANNING.MODE.STORY),
        name: "",
        rows: buildSprintStories().slice(0, 1),
      };

      assert.strictEqual(form.formatMissingFields(data, readFixtureText), "");
    });
  });
});
