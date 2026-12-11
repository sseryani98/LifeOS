import DialogManager from "com/lifeos/shared/DialogManager";
import Messaging from "com/lifeos/shared/Messaging";
import PageController from "sap/fe/core/PageController";
import type { Button$PressEvent } from "sap/m/Button";
import type { Input$LiveChangeEvent } from "sap/m/Input";
import type { SegmentedButton$SelectionChangeEvent } from "sap/m/SegmentedButton";
import type { Select$ChangeEvent } from "sap/m/Select";
import type { DropInfo$DropEvent } from "sap/ui/core/dnd/DropInfo";
import type UI5Element from "sap/ui/core/Element";
import HashChanger from "sap/ui/core/routing/HashChanger";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import ChainFlow from "com/lifeos/projecttracker/projectview/model/ChainFlow";
import ChainRoute from "com/lifeos/projecttracker/projectview/model/ChainRoute";
import CustomDialogFlow from "com/lifeos/projecttracker/projectview/model/CustomDialogFlow";
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import {
  CHAIN,
  COMPLETION_DIALOG,
  PAGE_ACTION,
  PROJECT_VIEW,
  SPRINT_PLANNING,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type { RowPressEvent } from "com/lifeos/projecttracker/projectview/model/types";

/**
 * Project view page controller: binds the header to the workspace row and
 * hands each press to its flow. The chain lives in ChainFlow, the custom
 * dialogs in CustomDialogFlow, so QUnit can reach both.
 *
 * @namespace com.lifeos.projecttracker.projectview.controller
 */
export default class ProjectView extends PageController {
  private readonly state = new JSONModel({ busy: true, readFailed: false });
  private readonly chain = new JSONModel({ ...CHAIN.DEFAULTS });
  private readonly messaging = new Messaging(this);
  private readonly dialogs = new DialogManager(this);
  private dialogFlow?: CustomDialogFlow;
  private chainFlow?: ChainFlow;

  /**
   * Initialises the page state and starts the workspace read.
   */
  public onInit(): void {
    super.onInit();
    this.setModel(this.state, PROJECT_VIEW.UI_MODEL);
    this.setModel(this.chain, CHAIN.MODEL);
    const service = new ProjectViewService(
      this.getAppComponent().getModel() as ODataModel,
    );
    this.dialogFlow = new CustomDialogFlow(this, this.dialogs, this.messaging, service);
    this.chainFlow = new ChainFlow(
      this,
      service,
      new ChainRoute(this.getAppComponent().getRouter(), HashChanger.getInstance()),
      this.chain,
    );
    void this._bindWorkspace(service);
  }

  /**
   * Writes a narrative entry against the page's workspace.
   */
  public onButtonAddNarrativeEntryPress(): void {
    void this._runPageAction(PAGE_ACTION.ADD_NARRATIVE_ENTRY);
  }

  /**
   * Opens the planning dialog in Add Story mode.
   */
  public onButtonAddStoryPress(): void {
    void this._readDialogFlow().openPlanning(SPRINT_PLANNING.MODE.STORY, this._readPage());
  }

  /**
   * Delegates to {@link CustomDialogFlow.addStoryRow}.
   * @param event the dialog button's press
   */
  public onButtonAddStoryRowPress(event: Button$PressEvent): void {
    this._readDialogFlow().addStoryRow(
      this.dialogs.readModel(event, SPRINT_PLANNING.MODEL),
    );
  }

  /**
   * Delegates to {@link CustomDialogFlow.closeDialogs}.
   * @param _event the dialog button's press; either dialog's Cancel lands here
   */
  public onButtonCancelDialogPress(_event: Button$PressEvent): void {
    this._readDialogFlow().closeDialogs();
  }

  /**
   * Opens the completion dialog, which names the open work before any write.
   */
  public onButtonCompleteInitiativePress(): void {
    void this._readDialogFlow().openCompletion();
  }

  /**
   * Edits the workspace focus; the dialog opens on the stored one.
   */
  public onButtonEditFocusPress(): void {
    void this._runPageAction(PAGE_ACTION.SAVE_FOCUS);
  }

  /**
   * Opens the planning dialog in Plan Sprint mode.
   */
  public onButtonPlanSprintPress(): void {
    void this._readDialogFlow().openPlanning(SPRINT_PLANNING.MODE.PLAN, this._readPage());
  }

  /**
   * Delegates to {@link CustomDialogFlow.removeStoryRow}.
   * @param event the row button's press
   */
  public onButtonRemoveStoryRowPress(event: Button$PressEvent): void {
    this._readDialogFlow().removeStoryRow(
      this.dialogs.readModel(event, SPRINT_PLANNING.MODEL),
      event.getSource(),
    );
  }

  /**
   * Delegates to {@link CustomDialogFlow.submitCompletion}.
   * @param event the dialog button's press
   */
  public onButtonSubmitCompletionPress(event: Button$PressEvent): void {
    void this._readDialogFlow().submitCompletion(
      this.dialogs.readModel(event, COMPLETION_DIALOG.MODEL),
      this._readPage(),
    );
  }

  /**
   * Delegates to {@link CustomDialogFlow.submitPlanning}.
   * @param event the dialog button's press
   */
  public onButtonSubmitSprintPlanningPress(event: Button$PressEvent): void {
    void this._readDialogFlow().submitPlanning(
      this.dialogs.readModel(event, SPRINT_PLANNING.MODEL),
      this._readPage(),
    );
  }

  /**
   * Delegates to {@link CustomDialogFlow.moveStoryRow}.
   * @param event the rows table's drop
   */
  public onDragDropInfoDrop(event: DropInfo$DropEvent): void {
    this._readDialogFlow().moveStoryRow(
      event.getParameter("draggedControl") as UI5Element,
      event.getParameter("droppedControl") as UI5Element,
    );
  }

  /**
   * Delegates to {@link CustomDialogFlow.writeStoryId}.
   * @param event the story ID input's live change
   */
  public onInputStoryIdLiveChange(event: Input$LiveChangeEvent): void {
    this._readDialogFlow().writeStoryId(
      event.getSource(),
      event.getParameter("value") as string,
    );
  }

  /**
   * Delegates to {@link CustomDialogFlow.filterStoryRows}.
   * @param event the mode button's selection change
   */
  public onSegmentedButtonModeSelectionChange(
    event: SegmentedButton$SelectionChangeEvent,
  ): void {
    this._readDialogFlow().filterStoryRows(
      event.getSource().getModel(SPRINT_PLANNING.MODEL) as JSONModel,
      String(event.getParameter("item")?.getKey()),
    );
  }

  /**
   * Delegates to {@link CustomDialogFlow.applyFricewType}.
   * @param event the type select's change
   */
  public onSelectFricewTypeChange(event: Select$ChangeEvent): void {
    this._readDialogFlow().applyFricewType(
      event.getSource(),
      String(event.getParameter("selectedItem")?.getKey()),
    );
  }

  /**
   * Shows the chain of the story a recently completed row belongs to.
   * @param event the table's row press
   */
  public onTableRecentCompletionsRowPress(event: RowPressEvent): void {
    this._selectPressedStory(event);
  }

  /**
   * Shows the chain of the pressed story.
   * @param event the Stories table's row press
   */
  public onTableStoriesRowPress(event: RowPressEvent): void {
    const row = event.getParameter("bindingContext");
    void this._readChainFlow().selectStory({
      ID: row.getProperty("ID") as string,
      story: row.getProperty("story") as string,
    });
  }

  /**
   * Shows the chain of the story a queue row belongs to.
   * @param event the queue table's row press
   */
  public onTableTaskQueueRowPress(event: RowPressEvent): void {
    this._selectPressedStory(event);
  }

  /**
   * Binds the chain, then the page, or raises the page's one failure strip. A
   * store with no workspace leaves the page unbound, so every section reads empty.
   * @param service the data-access layer the read runs through
   * @returns resolves once the page is bound or the failure is shown
   */
  private async _bindWorkspace(service: ProjectViewService): Promise<void> {
    try {
      const page = await service.readWorkspace();
      if (page) {
        // The chain binds before the page context, or every table on the page fails.
        await this._readChainFlow().showDefaultStory(page);
        this.getView()?.setBindingContext(page);
      }
    } catch {
      this.state.setProperty("/readFailed", true);
    } finally {
      this.state.setProperty("/busy", false);
    }
  }

  /**
   * Hands back the chain's flow built at init.
   * @returns the flow
   */
  private _readChainFlow(): ChainFlow {
    return this.chainFlow as ChainFlow;
  }

  /**
   * Hands back the custom dialogs' flow built at init.
   * @returns the flow
   */
  private _readDialogFlow(): CustomDialogFlow {
    return this.dialogFlow as CustomDialogFlow;
  }

  /**
   * Hands back the page's workspace row.
   * @returns the view's binding context
   */
  private _readPage(): Context {
    return this.getView()?.getBindingContext() as Context;
  }

  /**
   * Invokes a page-row action; its declared side effects refresh the page.
   * @param action the action's qualified name
   * @returns resolves once the action settles
   */
  private async _runPageAction(action: string): Promise<void> {
    await this._submitAction(action, this._readPage());
  }

  /**
   * Shows the chain of the story a queue or completion row names.
   * @param event the row press
   */
  private _selectPressedStory(event: RowPressEvent): void {
    void this._readChainFlow().selectStoryByReference(
      event.getParameter("bindingContext").getProperty("story") as string,
      this._readPage(),
    );
  }

  /**
   * Invokes an action through FE's generated dialog.
   * @param action the action's qualified name
   * @param contexts the row the action is bound to
   * @returns true once the action landed, false when it was refused or cancelled
   */
  private async _submitAction(action: string, contexts: Context): Promise<boolean> {
    try {
      await this.getExtensionAPI().getEditFlow().invokeAction(action, { contexts });
      return true;
    } catch {
      // The page adds no message of its own to a refusal or a cancel.
      return false;
    }
  }
}
