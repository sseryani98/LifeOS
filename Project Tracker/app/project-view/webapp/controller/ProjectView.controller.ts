import PageController from "sap/fe/core/PageController";
import type { Button$PressEvent } from "sap/m/Button";
import type { Input$LiveChangeEvent } from "sap/m/Input";
import type { Link$PressEvent } from "sap/m/Link";
import type { SegmentedButton$SelectionChangeEvent } from "sap/m/SegmentedButton";
import type { Select$ChangeEvent } from "sap/m/Select";
import type { DropInfo$DropEvent } from "sap/ui/core/dnd/DropInfo";
import type UI5Element from "sap/ui/core/Element";
import type JSONContext from "sap/ui/model/Context";
import HashChanger from "sap/ui/core/routing/HashChanger";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import DialogManager from "com/lifeos/shared/DialogManager";
import I18n from "com/lifeos/shared/I18n";
import Messaging from "com/lifeos/shared/Messaging";
import ChainRoute from "com/lifeos/projecttracker/projectview/model/ChainRoute";
import ChainStorySelector from "com/lifeos/projecttracker/projectview/model/ChainStorySelector";
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import SprintPlanningForm from "com/lifeos/projecttracker/projectview/model/SprintPlanningForm";
import {
  CHAIN,
  HEADER_FORM,
  PROJECT_VIEW,
  SPRINT_PLANNING,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  ChainPageData,
  PlanningDialogData,
  StoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";
import type ObjectPageLayout from "sap/uxap/ObjectPageLayout";

/**
 * Project view page controller. Binds the whole page to the one workspace the
 * store holds, so every section renders from that one binding: one loading
 * state and one read-failure state for the page, never one per section. The
 * header and planning writes go through the model layer and re-read the page.
 *
 * @namespace com.lifeos.projecttracker.projectview.controller
 */
export default class ProjectView extends PageController {
  private readonly state = new JSONModel({ busy: true, readFailed: false });
  private readonly chain = new JSONModel({
    ...CHAIN.DEFAULTS,
  });
  private readonly dialogs = new DialogManager(this);
  private readonly messaging = new Messaging(this);
  private service?: ProjectViewService;
  private route?: ChainRoute;
  private planning?: SprintPlanningForm;

  /**
   * Initialises the page state and starts the workspace read.
   */
  public onInit(): void {
    super.onInit();
    this.setModel(this.state, PROJECT_VIEW.UI_MODEL);
    this.setModel(this.chain, CHAIN.MODEL);
    this.service = new ProjectViewService(
      this.getAppComponent().getModel() as ODataModel,
    );
    const router = this.getAppComponent().getRouter();
    this.route = new ChainRoute(router, HashChanger.getInstance());
    void this._bindWorkspace(this.service);
  }

  /**
   * Opens the narrative entry dialog, fresh each time.
   */
  public onButtonAddNarrativeEntryPress(): void {
    void this.dialogs.openWithModel(
      HEADER_FORM.NARRATIVE_FRAGMENT,
      HEADER_FORM.MODEL,
      {
        ...HEADER_FORM.NARRATIVE_DEFAULTS,
      },
    );
  }

  /**
   * Opens the planning dialog in Add Story mode.
   */
  public onButtonAddStoryPress(): void {
    void this._openPlanning(SPRINT_PLANNING.MODE.STORY);
  }

  /**
   * Appends an empty story row to the plan.
   * @param event the dialog button's press
   */
  public onButtonAddStoryRowPress(event: Button$PressEvent): void {
    const model = this.dialogs.readModel(event, SPRINT_PLANNING.MODEL);
    const rows = model.getProperty("/rows") as StoryRow[];
    model.setProperty("/rows", [...rows, this._readPlanning().buildStoryRow()]);
  }

  /**
   * Closes whichever dialog is open, writing nothing.
   */
  public onButtonCancelDialogPress(): void {
    this._closeDialogs();
  }

  /**
   * Opens the completion dialog, fresh each time; it warns about open work itself.
   */
  public onButtonCompleteInitiativePress(): void {
    void this.dialogs.openWithModel(
      HEADER_FORM.COMPLETION_FRAGMENT,
      HEADER_FORM.MODEL,
      {
        ...HEADER_FORM.COMPLETION_DEFAULTS,
      },
    );
  }

  /**
   * Opens the planning dialog in Plan Sprint mode.
   */
  public onButtonPlanSprintPress(): void {
    void this._openPlanning(SPRINT_PLANNING.MODE.PLAN);
  }

  /**
   * Removes one story row from the plan.
   * @param event the row button's press
   */
  public onButtonRemoveStoryRowPress(event: Button$PressEvent): void {
    const model = this.dialogs.readModel(event, SPRINT_PLANNING.MODEL);
    const index = this._readRowIndex(event.getSource());
    const rows = model.getProperty("/rows") as StoryRow[];
    this._setRows(
      model,
      rows.filter((_row, position) => position !== index),
    );
  }

  /**
   * Saves the focus as edited in place; the edit never left the page's cache.
   */
  public onButtonSaveFocusPress(): void {
    void this._submitWrite((service, page) =>
      service.saveFocus(page, page.getProperty(PROJECT_VIEW.FOCUS) as string),
    );
  }

  /**
   * Completes the current sprint with the dialog's git facts.
   * @param event the dialog button's press
   */
  public onButtonSubmitCompletionPress(event: Button$PressEvent): void {
    const form = this.dialogs.readModel(event, HEADER_FORM.MODEL).getData() as {
      mergeCommit: string;
      tag: string;
    };
    void this._submitWrite((service, page) =>
      service.submitInitiativeCompletion(page, form.mergeCommit, form.tag),
    );
  }

  /**
   * Writes the dialog's narrative entry.
   * @param event the dialog button's press
   */
  public onButtonSubmitNarrativeEntryPress(event: Button$PressEvent): void {
    const form = this.dialogs.readModel(event, HEADER_FORM.MODEL).getData() as {
      kind: string;
      text: string;
    };
    void this._submitWrite((service, page) =>
      service.addNarrativeEntry(page, form.kind, form.text),
    );
  }

  /**
   * Writes the planning dialog: the whole sprint in Plan Sprint mode, or its
   * one story onto the picked sprint in Add Story mode.
   * @param event the dialog button's press
   */
  public onButtonSubmitSprintPlanningPress(event: Button$PressEvent): void {
    const data = this.dialogs
      .readModel(event, SPRINT_PLANNING.MODEL)
      .getData() as PlanningDialogData;
    const missing = this._readPlanning().formatMissingFields(
      data,
      (key, args) => I18n.getText(this, key, args),
    );
    if (missing) {
      this.messaging.showWarning(SPRINT_PLANNING.KEYS.FIELDS_MISSING, [
        missing,
      ]);
      return;
    }
    const stories = this._readPlanning().buildStories(data.rows);
    void this._submitWrite((service, page) =>
      data.mode === SPRINT_PLANNING.MODE.PLAN
        ? service.submitSprintPlan(page, {
          name: data.name,
          goal: data.goal,
          branch: data.branch,
          stories,
        })
        : service.addStory(page, String(data.targetId), stories[0]),
    );
  }

  /**
   * Moves a dragged story row onto the row it was dropped on.
   * @param event the table's drop
   */
  public onDragDropInfoDrop(event: DropInfo$DropEvent): void {
    const dragged = event.getParameter("draggedControl") as UI5Element;
    const model = dragged.getModel(SPRINT_PLANNING.MODEL) as JSONModel;
    const rows = this._readPlanning().moveRow(
      model.getProperty("/rows") as StoryRow[],
      this._readRowIndex(dragged),
      this._readRowIndex(event.getParameter("droppedControl") as UI5Element),
    );
    this._setRows(model, rows);
  }

  /**
   * Opens the chain of the story a Defect is scoped to, and scrolls to it.
   * @param event the Scope link's press
   */
  public onLinkDefectScopePress(event: Link$PressEvent): void {
    // Keyed from the row's story, never the link's text, which is display.
    const row = event.getSource().getBindingContext(CHAIN.MODEL);
    const slug = String(this.chain.getProperty("/page/slug"));
    const storyId = String(row?.getProperty("milestone/storyId"));
    this._selectStory(ChainStorySelector.formatStoryReference(slug, storyId));
    const layout = this.byId(CHAIN.LAYOUT_ID) as ObjectPageLayout;
    layout.scrollToSection(String(this.byId(CHAIN.SECTION_ID)?.getId()));
  }

  /**
   * Shows the chain of the story picked in the selector.
   * @param event the story select's change
   */
  public onSelectChainStoryChange(event: Select$ChangeEvent): void {
    this._selectStory(String(event.getParameter("selectedItem")?.getKey()));
  }

  /**
   * Re-checks every row's story ID for a clash as it is typed.
   * @param event the story ID input's live change
   */
  public onInputStoryIdLiveChange(event: Input$LiveChangeEvent): void {
    const context = this._readRowContext(event.getSource());
    const model = context.getModel() as JSONModel;
    model.setProperty("storyId", event.getParameter("value"), context);
    this._setRows(model, model.getProperty("/rows") as StoryRow[]);
  }

  /**
   * Fits the rows to the mode switched to, so Add Story never hides unsent rows.
   * @param event the mode button's selection change
   */
  public onSegmentedButtonModeSelectionChange(
    event: SegmentedButton$SelectionChangeEvent,
  ): void {
    const model = event
      .getSource()
      .getModel(SPRINT_PLANNING.MODEL) as JSONModel;
    const mode = String(event.getParameter("item")?.getKey());
    this._setRows(
      model,
      this._readPlanning().filterRowsForMode(
        model.getProperty("/rows") as StoryRow[],
        mode,
      ),
    );
  }

  /**
   * Applies a row's type pre-fill: a Form or Report row is ticked as shipping UI.
   * @param event the type select's change
   */
  public onSelectFricewTypeChange(event: Select$ChangeEvent): void {
    const context = this._readRowContext(event.getSource());
    const row = { ...(context.getObject() as StoryRow) };
    const type = String(event.getParameter("selectedItem")?.getKey());
    (context.getModel() as JSONModel).setProperty(
      context.getPath(),
      this._readPlanning().applyFricewType(row, type),
    );
  }

  /**
   * Binds the page to the workspace, or raises the page's one failure strip. A
   * store with no workspace leaves the page unbound, so every section reads empty.
   * @param service the data-access layer the read runs through
   * @returns resolves once the page is bound or the failure is shown
   */
  private async _bindWorkspace(service: ProjectViewService): Promise<void> {
    try {
      const context = await service.readWorkspace();
      if (context) {
        this.getView()?.setBindingContext(context);
        await this._renderChain(context);
      }
    } catch {
      this.state.setProperty("/readFailed", true);
    } finally {
      this.state.setProperty("/busy", false);
    }
  }

  /**
   * Closes every page dialog; closing one that is not open does nothing.
   */
  private _closeDialogs(): void {
    for (const dialogId of [
      ...HEADER_FORM.DIALOG_IDS,
      SPRINT_PLANNING.DIALOG_ID,
    ]) {
      this.dialogs.close(dialogId);
    }
  }

  /**
   * Reads the planning snapshot fresh and opens the dialog over it.
   * @param mode the mode the dialog opens in
   * @returns resolves once the dialog is open
   */
  private async _openPlanning(mode: string): Promise<void> {
    const source = await (
      this.service as ProjectViewService
    ).readPlanningSource(this.getView()?.getBindingContext() as Context);
    this.planning = new SprintPlanningForm(source);
    await this.dialogs.openWithModel(
      SPRINT_PLANNING.FRAGMENT,
      SPRINT_PLANNING.MODEL,
      this.planning.buildDialogData(mode),
    );
  }

  /**
   * Hands back the planning rules of the dialog that is open.
   * @returns the planning form
   */
  private _readPlanning(): SprintPlanningForm {
    return this.planning as SprintPlanningForm;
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
   * A failure is the chain's own strip: the header read already landed.
   * @param page the page's project-view row
   * @param requested the story to keep showing, else the route's
   * @returns resolves once the section is filled or its failure shown
   */
  private async _renderChain(page: Context, requested?: string): Promise<void> {
    try {
      const service = this.service as ProjectViewService;
      const selector = new ChainStorySelector(
        await service.readChainSource(page),
      );
      this.chain.setData(
        selector.buildSection(requested ?? this.route?.readStory()),
      );
    } catch {
      this.chain.setProperty("/failed", true);
    }
  }

  /**
   * Shows one story's chain and reflects it in the route.
   * @param storyRef the story's qualified reference
   */
  private _selectStory(storyRef: string): void {
    const page = this.chain.getProperty("/page") as ChainPageData;
    this.chain.setData(new ChainStorySelector(page).buildSection(storyRef));
    this.route?.writeStory(storyRef);
  }

  /**
   * Stores the rows with each one's clash flag recomputed.
   * @param model the dialog's model
   * @param rows the rows, in their order
   */
  private _setRows(model: JSONModel, rows: StoryRow[]): void {
    const clashes = new Set(this._readPlanning().findDuplicateRows(rows));
    model.setProperty(
      "/rows",
      rows.map((row, index) => ({ ...row, duplicate: clashes.has(index) })),
    );
  }

  /**
   * Runs one write against the page's row. A refusal leaves the dialog
   * open and says why; the server wrote nothing.
   * @param write the write, given the model layer and the page's row
   * @returns resolves once the write landed or its refusal is shown
   */
  private async _submitWrite(
    write: (service: ProjectViewService, page: Context) => Promise<unknown>,
  ): Promise<void> {
    const page = this.getView()?.getBindingContext() as Context;
    try {
      const warnings = (await write(
        this.service as ProjectViewService,
        page,
      )) as string[] | undefined;
      this._closeDialogs();
      // A plan or a story adds stories the selector must offer.
      void this._renderChain(
        page,
        this.chain.getProperty("/storyRef") as string | undefined,
      );
      if (warnings?.length) {
        this.messaging.showWarning("sprintPlanWarned", [warnings.join("\n")]);
        return;
      }
      this.messaging.showToast("headerWriteSaved");
    } catch (error: unknown) {
      this.messaging.showWarning("headerWriteRefused", [
        (error as Error).message,
      ]);
    }
  }
}
