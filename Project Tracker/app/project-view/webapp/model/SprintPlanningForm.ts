import { SPRINT_PLANNING } from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  PlanningDialogData,
  PlanningInitiative,
  PlanningSource,
  PlanSprintDefaults,
  SprintStory,
  StoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * SprintPlanningForm — the planning dialog's rules over one page snapshot: its
 * pre-fills, the Add Story targets, the story rows and their order, and the
 * live duplicate check. Every pre-fill is a visible, editable value; the server
 * stays the authority on every rule this class only anticipates.
 *
 * @namespace com.lifeos.projecttracker.projectview.model
 */
export default class SprintPlanningForm {
  private readonly source: PlanningSource;

  /**
   * @param source the page's current sprint and every sprint with its stories
   */
  public constructor(source: PlanningSource) {
    this.source = source;
  }

  /**
   * Pre-fills Plan Sprint: the current sprint's name with its sprint number
   * incremented, and the branch named after it. With no current sprint there
   * is nothing to increment, so the name starts blank rather than invented.
   * @returns the name, an empty goal and the branch
   */
  public buildPlanSprintDefaults(): PlanSprintDefaults {
    if (!this.source.currentInitiativeName) {
      return { name: "", goal: "", branch: SPRINT_PLANNING.BRANCH_PREFIX };
    }
    const [current] = this.source.currentInitiativeName.split(/\s/);
    const name = current.replace(/(\d+)(?!.*\d)/, digits =>
      String(Number(digits) + 1),
    );
    return {
      name,
      goal: "",
      branch: `${SPRINT_PLANNING.BRANCH_PREFIX}${name}`,
    };
  }

  /**
   * Builds what the dialog opens with in either mode, fresh each time.
   * @param mode the mode the dialog opens in
   * @returns the dialog's data
   */
  public buildDialogData(mode: string): PlanningDialogData {
    return {
      mode,
      ...this.buildPlanSprintDefaults(),
      targetId: this.findDefaultTargetId(),
      targets: this.listTargetInitiatives(),
      rows: [this.buildStoryRow()],
      openWork: this.source.priorSprintOpenWork ?? [],
    };
  }

  /**
   * Starts an empty story row. Ships UI has no default: an untouched row sends
   * null, which the server refuses, rather than a false it would accept.
   * @returns the row
   */
  public buildStoryRow(): StoryRow {
    return { storyId: "", fricewType: "", description: "", shipsUi: null };
  }

  /**
   * Shapes the rows into the action's story input, in the order given.
   * @param rows the rows, in their final order
   * @returns each row's four story fields, nothing else
   */
  public buildStories(rows: StoryRow[]): SprintStory[] {
    return rows.map(({ storyId, fricewType, description, shipsUi }) => ({
      storyId,
      fricewType,
      description,
      shipsUi,
    }));
  }

  /**
   * Fits the rows to a mode switched to. Add Story writes one story, so rows
   * past the first would stay on screen and never be sent; they go instead.
   * @param rows the rows, in their order
   * @param mode the mode switched to
   * @returns the rows the mode can write
   */
  public filterRowsForMode<Row>(rows: Row[], mode: string): Row[] {
    return mode === SPRINT_PLANNING.MODE.STORY ? rows.slice(0, 1) : rows;
  }

  /**
   * Sets a row's type, ticking Ships UI on a Form or Report row as a pre-fill
   * the row may still clear. Any other type leaves the tick as it was.
   * @param row the row
   * @param fricewType the type picked
   * @returns the same row
   */
  public applyFricewType(row: StoryRow, fricewType: string): StoryRow {
    row.fricewType = fricewType;
    if (SPRINT_PLANNING.SHIPS_UI_TYPES.includes(fricewType)) row.shipsUi = true;
    return row;
  }

  /**
   * Names every field a save would be refused for being empty, row by row, so
   * the dialog can say which row and field before anything is sent. The
   * server still judges the save; this only spares a round trip and a vague
   * refusal for an unanswered Ships UI.
   * @param data the dialog's data
   * @param textOf resolves an i18n key, with its placeholder values
   * @returns one line per incomplete part, or "" when nothing is missing
   */
  public formatMissingFields(
    data: PlanningDialogData,
    textOf: (key: string, args?: string[]) => string,
  ): string {
    const labelsOf = (fields: readonly string[]): string =>
      fields
        .map(field => textOf(SPRINT_PLANNING.FIELD_LABELS[field]))
        .join(", ");
    const sprintMissing =
      data.mode === SPRINT_PLANNING.MODE.PLAN
        ? SPRINT_PLANNING.REQUIRED_SPRINT_FIELDS.filter(field =>
            this._isBlank(data[field]),
          )
        : [];
    const lines = sprintMissing.length
      ? [textOf(SPRINT_PLANNING.KEYS.SPRINT_MISSING, [labelsOf(sprintMissing)])]
      : [];
    data.rows.forEach((row, index) => {
      const missing = SPRINT_PLANNING.REQUIRED_ROW_FIELDS.filter(field =>
        this._isBlank(row[field]),
      );
      if (missing.length) {
        lines.push(
          textOf(SPRINT_PLANNING.KEYS.ROW_MISSING, [
            String(index + 1),
            labelsOf(missing),
          ]),
        );
      }
    });
    return lines.join("\n");
  }

  /**
   * Names the sprint Add Story targets until another is picked.
   * @returns the current sprint's key
   */
  public findDefaultTargetId(): string | null {
    return this.source.currentInitiativeID;
  }

  /**
   * Finds the rows whose story ID is already taken: by any sprint of the
   * workspace, closed ones included, or by an earlier row. A blank ID is not
   * yet an ID. An aid only; the save is still judged by the server.
   * @param rows the rows, in their current order
   * @returns the indexes of the rows that clash
   */
  public findDuplicateRows(rows: StoryRow[]): number[] {
    const taken = new Set(
      this.source.initiatives.flatMap(initiative =>
        initiative.milestones.map(milestone => milestone.storyId),
      ),
    );
    const clashes: number[] = [];
    rows.forEach((row, index) => {
      const storyId = row.storyId.trim();
      if (!storyId) return;
      if (taken.has(storyId)) clashes.push(index);
      taken.add(storyId);
    });
    return clashes;
  }

  /**
   * Lists the sprints a story may be added to: every Active one, never a
   * Complete one.
   * @returns the Active sprints
   */
  public listTargetInitiatives(): PlanningInitiative[] {
    return this.source.initiatives.filter(
      initiative => initiative.status_code === SPRINT_PLANNING.ACTIVE_STATUS,
    );
  }

  /**
   * Moves one row to a new place; the rows between shift by one.
   * @param rows the rows
   * @param fromIndex the row's current index
   * @param toIndex the index it ends at
   * @returns the rows in their new order
   */
  public moveRow<Row>(rows: Row[], fromIndex: number, toIndex: number): Row[] {
    const moved = [...rows];
    const [row] = moved.splice(fromIndex, 1);
    moved.splice(toIndex, 0, row);
    return moved;
  }

  /**
   * Reports whether a field is unanswered: never set, or only whitespace.
   * @param value the field's value
   * @returns true when the value counts as missing
   */
  private _isBlank(value: unknown): boolean {
    return value === null || value === undefined || String(value).trim() === "";
  }
}
