/// <reference types="qunit" />
import { NEW_TABLE } from "../data/constants";
import { buildFakeMacroTable, loadCardColumnVisibility } from "../support/macroTableFakes";

QUnit.module("CardColumnVisibility — a card without supplementary cards", () => {
  /** A card with no supplementary card has nobody to attribute a row to, so its Card column must not show. */
  QUnit.test("leaves the Card entry out of the New table's variant", async assert => {
    const fake = buildFakeMacroTable(NEW_TABLE.COLUMNS, NEW_TABLE.ORDERING);
    await new (await loadCardColumnVisibility())(fake.table).applyVisibility(false);
    assert.deepEqual(fake.readVisibleColumns(), [...NEW_TABLE.COLUMNS_WITHOUT_CARD]);
  });

  /** A variant set without the table's ordering ungroups it, and the review tables must stay grouped by description. */
  QUnit.test("keeps the table's grouping and sort when it hides the Card column", async assert => {
    const fake = buildFakeMacroTable(NEW_TABLE.COLUMNS, NEW_TABLE.ORDERING);
    await new (await loadCardColumnVisibility())(fake.table).applyVisibility(false);
    assert.deepEqual(fake.readOrdering(), {
      GroupBy: ["rawDescription"],
      SortOrder: [{ Property: "rawDescription", Descending: false }],
    });
  });

  /** Hiding twice must not touch any other column. */
  QUnit.test("changes nothing when the Card column is already hidden", async assert => {
    const fake = buildFakeMacroTable(NEW_TABLE.COLUMNS_WITHOUT_CARD, NEW_TABLE.ORDERING);
    await new (await loadCardColumnVisibility())(fake.table).applyVisibility(false);
    assert.deepEqual(fake.readVisibleColumns(), [...NEW_TABLE.COLUMNS_WITHOUT_CARD]);
  });
});

QUnit.module("CardColumnVisibility — a card with supplementary cards", () => {
  /** Rows of a card with supplementary cards are attributed per cardmember, so the Card column must show where it sits. */
  QUnit.test("keeps every column in place when the Card column already shows", async assert => {
    const fake = buildFakeMacroTable(NEW_TABLE.COLUMNS, NEW_TABLE.ORDERING);
    await new (await loadCardColumnVisibility())(fake.table).applyVisibility(true);
    assert.deepEqual(fake.readVisibleColumns(), [...NEW_TABLE.COLUMNS]);
  });

  /** Resuming a card with supplementary cards after one without must bring the Card column back, between the editors and the row actions. */
  QUnit.test("puts the Card column back where it was after a session that hid it", async assert => {
    const fake = buildFakeMacroTable(NEW_TABLE.COLUMNS, NEW_TABLE.ORDERING);
    const visibility = new (await loadCardColumnVisibility())(fake.table);
    await visibility.applyVisibility(false);
    await visibility.applyVisibility(true);
    assert.deepEqual(fake.readVisibleColumns(), [...NEW_TABLE.COLUMNS]);
    assert.deepEqual(fake.readOrdering(), {
      GroupBy: ["rawDescription"],
      SortOrder: [{ Property: "rawDescription", Descending: false }],
    });
  });

  /** A table that does not list the Card column yet must gain it once, after the editors and before the row actions. */
  QUnit.test("shows the Card column before the row actions on a table that does not list it", async assert => {
    const fake = buildFakeMacroTable(NEW_TABLE.COLUMNS_WITHOUT_CARD, NEW_TABLE.ORDERING);
    await new (await loadCardColumnVisibility())(fake.table).applyVisibility(true);
    assert.deepEqual(fake.readVisibleColumns(), [...NEW_TABLE.COLUMNS]);
  });

  /** With no row action to stop before, the Card column must still show, after every editor. */
  QUnit.test("shows the Card column last on a table with no row actions", async assert => {
    const fake = buildFakeMacroTable(NEW_TABLE.EDITORS_ONLY, NEW_TABLE.ORDERING);
    await new (await loadCardColumnVisibility())(fake.table).applyVisibility(true);
    assert.deepEqual(fake.readVisibleColumns(), [...NEW_TABLE.EDITORS_ONLY, NEW_TABLE.CARD_ENTRY]);
  });

  /** A user who moved the Card column must find it where they left it, not reset to before the row actions. */
  QUnit.test("puts a moved Card column back at its own place, not before the row actions", async assert => {
    const fake = buildFakeMacroTable(NEW_TABLE.COLUMNS_CARD_AFTER_DATE, NEW_TABLE.ORDERING);
    const visibility = new (await loadCardColumnVisibility())(fake.table);
    await visibility.applyVisibility(false);
    await visibility.applyVisibility(true);
    assert.deepEqual(fake.readVisibleColumns(), [...NEW_TABLE.COLUMNS_CARD_AFTER_DATE]);
  });
});
