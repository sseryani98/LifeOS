import type DialogManager from "com/lifeos/shared/DialogManager";
import I18n from "com/lifeos/shared/I18n";
import type Messaging from "com/lifeos/shared/Messaging";
import type { I18nModelSource } from "com/lifeos/shared/types";
import type UI5Element from "sap/ui/core/Element";
import type JSONContext from "sap/ui/model/Context";
import type JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import SprintPlanningForm from "com/lifeos/projecttracker/projectview/model/SprintPlanningForm";
import {
  COMPLETION_DIALOG,
  DIALOG_ACTION,
  SPRINT_PLANNING,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  CompletionDialogData,
  DialogOutcome,
  DialogRefusal,
  DialogWrite,
  PlanningDialogData,
  PlanningStoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * What the Sprint Planning and Complete Initiative dialogs
 * do between the page controller's handlers and the model layer: opening each
 * fresh, editing the story rows, and the save with its busy, refusal and
 * confirmation. The planning dialog's rules live in SprintPlanningForm.
 *
 * @namespace com.lifeos.projecttracker.projectview.model
 */
export default class CustomDialogFlow {
  private readonly host: I18nModelSource;
  private readonly dialogs: DialogManager;
  private readonly messaging: Messaging;
  private readonly service: ProjectViewService;
  private planning?: SprintPlanningForm;

  /**
   * @param host the page controller, whose view carries the i18n model
   * @param dialogs the page's dialog helper
   * @param messaging the page's messaging helper
   * @param service the data-access layer every write runs through
   */
  public constructor(
    host: I18nModelSource,
    dialogs: DialogManager,
    messaging: Messaging,
    service: ProjectViewService,
  ) {
    this.host = host;
    this.dialogs = dialogs;
    this.messaging = messaging;
    this.service = service;
  }

  /**
   * Appends an empty story row to the plan.
   * @param model the planning dialog's model
   */
  public addStoryRow(model: JSONModel): void {
    const rows = model.getProperty("/rows") as PlanningStoryRow[];
    model.setProperty("/rows", [...rows, this._readPlanning().buildStoryRow()]);
  }

  /**
   * Applies a row's type pre-fill: a Form or Report row is ticked as shipping UI.
   * @param control the row's type select
   * @param fricewType the type picked
   */
  public applyFricewType(control: UI5Element, fricewType: string): void {
    const context = this._readRowContext(control);
    (context.getModel() as JSONModel).setProperty(
      context.getPath(),
      this._readPlanning().applyFricewType(
        { ...(context.getObject() as PlanningStoryRow) },
        fricewType,
      ),
    );
  }

  /**
   * Closes whichever custom dialog is open, writing nothing.
   */
  public closeDialogs(): void {
    for (const dialogId of [
      SPRINT_PLANNING.DIALOG_ID,
      COMPLETION_DIALOG.DIALOG_ID,
    ]) {
      this.dialogs.close(dialogId);
    }
  }

  /**
   * Fits the rows to the mode switched to, so Add Story never hides unsent rows.
   * @param model the planning dialog's model
   * @param mode the mode switched to
   */
  public filterStoryRows(model: JSONModel, mode: string): void {
    this._setRows(
      model,
      this._readPlanning().filterRowsForMode(
        model.getProperty("/rows") as PlanningStoryRow[],
        mode,
      ),
    );
  }

  /**
   * Moves a dragged story row onto the row it was dropped on.
   * @param dragged the dragged row
   * @param dropped the row it was dropped on
   */
  public moveStoryRow(dragged: UI5Element, dropped: UI5Element): void {
    const model = dragged.getModel(SPRINT_PLANNING.MODEL) as JSONModel;
    this._setRows(
      model,
      this._readPlanning().moveRow(
        model.getProperty("/rows") as PlanningStoryRow[],
        this._readRowIndex(dragged),
        this._readRowIndex(dropped),
      ),
    );
  }

  /**
   * Opens the completion dialog, fresh each time; it names the open work
   * itself, before anything is written.
   * @returns resolves once the dialog is open
   */
  public async openCompletion(): Promise<void> {
    await this.dialogs.openWithModel(
      COMPLETION_DIALOG.FRAGMENT,
      COMPLETION_DIALOG.MODEL,
      {
        ...COMPLETION_DIALOG.DEFAULTS,
        ...this._buildNoRefusal(COMPLETION_DIALOG.FIELDS),
      },
    );
  }

  /**
   * Reads the planning snapshot fresh and opens the dialog over it, so the
   * open-work notice never names work another write has since closed.
   * @param mode the mode the dialog opens in
   * @param page the page's project-view row
   * @returns resolves once the dialog is open or the failed read is shown
   */
  public async openPlanning(mode: string, page: Context): Promise<void> {
    try {
      this.planning = new SprintPlanningForm(
        await this.service.readPlanningSource(page),
      );
    } catch {
      this.messaging.showError("readFailed");
      return;
    }
    await this.dialogs.openWithModel(
      SPRINT_PLANNING.FRAGMENT,
      SPRINT_PLANNING.MODEL,
      this.planning.buildDialogData(mode),
    );
  }

  /**
   * Removes one story row from the plan.
   * @param model the planning dialog's model
   * @param control the row's remove button
   */
  public removeStoryRow(model: JSONModel, control: UI5Element): void {
    const index = this._readRowIndex(control);
    const rows = model.getProperty("/rows") as PlanningStoryRow[];
    this._setRows(
      model,
      rows.filter((_row, position) => position !== index),
    );
  }

  /**
   * Completes the current sprint with the dialog's git facts.
   * @param model the completion dialog's model
   * @param page the page's project-view row
   * @returns resolves once the write landed or its refusal is shown
   */
  public async submitCompletion(
    model: JSONModel,
    page: Context,
  ): Promise<void> {
    const form = model.getData() as CompletionDialogData;
    await this._submitWrite(
      model,
      {
        dialogId: COMPLETION_DIALOG.DIALOG_ID,
        fields: COMPLETION_DIALOG.FIELDS,
        savedKey: DIALOG_ACTION.KEYS.COMPLETION_SAVED,
        savedArgs: [],
      },
      async () => {
        await this.service.submitInitiativeCompletion(
          page,
          form.mergeCommit,
          form.tag,
        );
        return [];
      },
    );
  }

  /**
   * Writes the planning dialog: the whole sprint in Plan Sprint mode, or its
   * one story onto the picked sprint in Add Story mode. A missing field is
   * named in the dialog and nothing is sent.
   * @param model the planning dialog's model
   * @param page the page's project-view row
   * @returns resolves once the write landed, its refusal is shown, or nothing was sent
   */
  public async submitPlanning(model: JSONModel, page: Context): Promise<void> {
    const data = model.getData() as PlanningDialogData;
    const planning = this._readPlanning();
    const missing = planning.formatMissingFields(data, (key, args) =>
      I18n.getText(this.host, key, args),
    );
    if (missing) {
      model.setData(
        {
          ...this._buildNoRefusal(SPRINT_PLANNING.FIELDS),
          refusal: I18n.getText(
            this.host,
            SPRINT_PLANNING.KEYS.FIELDS_MISSING,
            [missing],
          ),
        },
        true,
      );
      return;
    }
    const stories = planning.buildStories(data.rows);
    await this._submitWrite(
      model,
      {
        dialogId: SPRINT_PLANNING.DIALOG_ID,
        fields: SPRINT_PLANNING.FIELDS,
        savedKey: DIALOG_ACTION.KEYS.PLANNING_SAVED,
        savedArgs: [planning.findSavedSprintName(data)],
      },
      () =>
        data.mode === SPRINT_PLANNING.MODE.PLAN
          ? this.service.submitSprintPlan(page, {
              name: data.name,
              goal: data.goal,
              branch: data.branch,
              stories,
            })
          : this.service.addStory(page, String(data.targetId), stories[0]),
    );
  }

  /**
   * Stores a row's typed story ID and re-checks every row for a clash.
   * @param control the row's story ID input
   * @param storyId the ID as typed so far
   */
  public writeStoryId(control: UI5Element, storyId: string): void {
    const context = this._readRowContext(control);
    const model = context.getModel() as JSONModel;
    model.setProperty("storyId", storyId, context);
    this._setRows(model, model.getProperty("/rows") as PlanningStoryRow[]);
  }

  /**
   * Builds a dialog's state with nothing refused, one blank text per field.
   * Every field is named, so merging it over the last refusal clears each mark.
   * @param fields the fields the dialog shows
   * @returns the cleared refusal state
   */
  private _buildNoRefusal(fields: readonly string[]): DialogRefusal {
    return {
      refusal: "",
      fieldRefusals: Object.fromEntries(fields.map(field => [field, ""])),
    };
  }

  /**
   * Hands back the planning rules of the dialog that is open.
   * @returns the planning form
   */
  private _readPlanning(): SprintPlanningForm {
    return this.planning as SprintPlanningForm;
  }

  /**
   * Reads a refused write as its dialog shows it. Each refusal naming one of
   * the dialog's fields marks that field with its own text; every other one
   * shows at the top, so no refusal is dropped, nor any one of a save
   * refused on several fields at once.
   * @param error the write's rejection
   * @param fields the fields the dialog shows
   * @returns the top text and each field's own text
   */
  private _readRefusal(
    error: unknown,
    fields: readonly string[],
  ): DialogRefusal {
    const refused = error as {
      message?: string;
      error?: { message?: string; target?: string; details?: { message?: string; target?: string }[] };
    };
    const details = refused.error?.details ?? [];
    const entries = details.length ? details : [refused.error ?? {}];
    const shown = this._buildNoRefusal(fields);
    const unplaced: string[] = [];
    for (const entry of entries) {
      const text = String(entry.message ?? refused.message);
      const field = this._readTargetField(entry.target);
      if (fields.includes(field)) {
        shown.fieldRefusals[field] = [shown.fieldRefusals[field], text]
          .filter(Boolean)
          .join("\n");
      } else {
        unplaced.push(text);
      }
    }
    return { ...shown, refusal: unplaced.join("\n") };
  }

  /**
   * Reads the story row a control inside the rows table is bound to.
   * @param control a control inside one row
   * @returns the row's binding context
   */
  private _readRowContext(control: UI5Element): JSONContext {
    return control.getBindingContext(SPRINT_PLANNING.MODEL) as JSONContext;
  }

  /**
   * Reads a row's index from its binding path, the last segment of /rows/{n}.
   * @param control a control inside one row
   * @returns the row's index
   */
  private _readRowIndex(control: UI5Element): number {
    return Number(this._readRowContext(control).getPath().split("/").pop());
  }

  /**
   * Reads the field a refusal names. Without the trim, a refusal aimed at a
   * dialog field would match none and land at the top instead.
   * @param target the refusal's target, if any
   * @returns the target's last segment, or "" for none
   */
  private _readTargetField(target: string | undefined): string {
    return String(target ?? "").split("/").pop() ?? "";
  }

  /**
   * Stores the rows with each one's clash flag recomputed.
   * @param model the dialog's model
   * @param rows the rows, in their order
   */
  private _setRows(model: JSONModel, rows: PlanningStoryRow[]): void {
    const clashes = new Set(this._readPlanning().findDuplicateRows(rows));
    model.setProperty(
      "/rows",
      rows.map((row, index) => ({ ...row, duplicate: clashes.has(index) })),
    );
  }

  /**
   * Shows a write's failure in its dialog. A failed re-read is no refusal: the
   * write stands, so the dialog closes on the page's error instead.
   * @param model the dialog's model
   * @param outcome the dialog's id and fields
   * @param error the write's rejection
   */
  private _showRefusal(
    model: JSONModel,
    outcome: DialogOutcome,
    error: unknown,
  ): void {
    if ((error as Error).message === DIALOG_ACTION.KEYS.REFRESH_FAILED) {
      this.dialogs.close(outcome.dialogId);
      this.messaging.showError(DIALOG_ACTION.KEYS.REFRESH_FAILED);
      return;
    }
    model.setData(this._readRefusal(error, outcome.fields), true);
  }

  /**
   * Runs one dialog write with its Save busy until the response. A refusal
   * stays in the dialog, never a box over it; a write with warnings closes on
   * a Warning box naming them, a clean one on a toast.
   * @param model the dialog's model
   * @param outcome the dialog's id, its fields and its confirmation
   * @param write the write
   * @returns resolves once the write landed or its refusal is shown
   */
  private async _submitWrite(
    model: JSONModel,
    outcome: DialogOutcome,
    write: DialogWrite,
  ): Promise<void> {
    model.setData({ ...this._buildNoRefusal(outcome.fields), busy: true }, true);
    try {
      const warnings = await write();
      this.dialogs.close(outcome.dialogId);
      if (warnings.length) {
        this.messaging.showWarning(DIALOG_ACTION.KEYS.WARNED, [warnings.join("\n")]);
        return;
      }
      this.messaging.showToast(outcome.savedKey, outcome.savedArgs);
    } catch (error: unknown) {
      this._showRefusal(model, outcome, error);
    } finally {
      model.setProperty("/busy", false);
    }
  }
}
