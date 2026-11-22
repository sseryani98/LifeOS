import PageController from "sap/fe/core/PageController";
import type { Button$PressEvent } from "sap/m/Button";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import DialogManager from "com/lifeos/shared/DialogManager";
import Messaging from "com/lifeos/shared/Messaging";
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import {
  HEADER_FORM,
  PROJECT_VIEW,
} from "com/lifeos/projecttracker/projectview/model/constants";

/**
 * Project view page controller. Binds the whole page to the one workspace the
 * store holds, so every section renders from that one binding: one loading
 * state and one read-failure state for the page, never one per section. The
 * header's three writes go through the model layer and re-read the page.
 *
 * @namespace com.lifeos.projecttracker.projectview.controller
 */
export default class ProjectView extends PageController {
  private readonly state = new JSONModel({ busy: true, readFailed: false });
  private readonly dialogs = new DialogManager(this);
  private readonly messaging = new Messaging(this);
  private service?: ProjectViewService;

  /**
   * Initialises the page state and starts the workspace read.
   */
  public onInit(): void {
    super.onInit();
    this.setModel(this.state, PROJECT_VIEW.UI_MODEL);
    this.service = new ProjectViewService(
      this.getAppComponent().getModel() as ODataModel,
    );
    void this._bindWorkspace(this.service);
  }

  /**
   * Opens the narrative entry dialog, fresh each time.
   */
  public onButtonAddNarrativeEntryPress(): void {
    void this.dialogs.openWithModel(HEADER_FORM.NARRATIVE_FRAGMENT, HEADER_FORM.MODEL, {
      ...HEADER_FORM.NARRATIVE_DEFAULTS,
    });
  }

  /**
   * Closes whichever header dialog is open, writing nothing.
   */
  public onButtonCancelDialogPress(): void {
    this._closeDialogs();
  }

  /**
   * Opens the completion dialog, fresh each time; it warns about open work itself.
   */
  public onButtonCompleteInitiativePress(): void {
    void this.dialogs.openWithModel(HEADER_FORM.COMPLETION_FRAGMENT, HEADER_FORM.MODEL, {
      ...HEADER_FORM.COMPLETION_DEFAULTS,
    });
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
   * Binds the page to the workspace, or raises the page's one failure strip. A
   * store with no workspace leaves the page unbound, so every section reads empty.
   * @param service the data-access layer the read runs through
   * @returns resolves once the page is bound or the failure is shown
   */
  private async _bindWorkspace(service: ProjectViewService): Promise<void> {
    try {
      const context = await service.readWorkspace();
      if (context) this.getView()?.setBindingContext(context);
    } catch {
      this.state.setProperty("/readFailed", true);
    } finally {
      this.state.setProperty("/busy", false);
    }
  }

  /**
   * Closes both header dialogs; closing one that is not open does nothing.
   */
  private _closeDialogs(): void {
    for (const dialogId of HEADER_FORM.DIALOG_IDS) this.dialogs.close(dialogId);
  }

  /**
   * Runs one header write against the page's row. A refusal leaves the dialog
   * open and says why; the server wrote nothing.
   * @param write the write, given the model layer and the page's row
   * @returns resolves once the write landed or its refusal is shown
   */
  private async _submitWrite(
    write: (service: ProjectViewService, page: Context) => Promise<unknown>,
  ): Promise<void> {
    try {
      await write(
        this.service as ProjectViewService,
        this.getView()?.getBindingContext() as Context,
      );
      this._closeDialogs();
      this.messaging.showToast("headerWriteSaved");
    } catch (error: unknown) {
      this.messaging.showWarning("headerWriteRefused", [(error as Error).message]);
    }
  }
}
