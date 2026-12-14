import BasePageController from "com/financialplanner/shared/BasePageController";
import CardColumnVisibility from "com/financialplanner/csvimportwizard/model/CardColumnVisibility";
import CsvImportWizardService from "com/financialplanner/csvimportwizard/model/CsvImportWizardService";
import formatter from "com/financialplanner/csvimportwizard/model/formatter";
import DialogManager from "com/lifeos/shared/DialogManager";
import Messaging from "com/lifeos/shared/Messaging";
import JSONModel from "sap/ui/model/json/JSONModel";
import {
  CONTROL_ID,
  CREATE_DIALOG,
  DIALOG,
  SESSION_STATE,
  WIZARD_STEP,
} from "com/financialplanner/csvimportwizard/model/constants";
import type { Button$PressEvent } from "sap/m/Button";
import type Wizard from "sap/m/Wizard";
import type { Wizard$NavigationChangeEvent } from "sap/m/Wizard";
import type WizardStep from "sap/m/WizardStep";
import type Table from "sap/fe/macros/Table";
import type { Table$SelectionChangeEvent } from "sap/fe/macros/table/Table";
import type View from "sap/ui/core/mvc/View";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import type { FileUploader$ChangeEvent } from "sap/ui/unified/FileUploader";
import type {
  CreateDialogState,
  ImportSummary,
  SessionRef,
  UploadFile,
} from "com/financialplanner/csvimportwizard/model/types";

/**
 * CSV Import Wizard controller: Step 1 picks the card and the files, Step 2
 * reviews the session's staged rows, Step 3 saves. Every row operation runs on
 * the server; this controller only binds the page to the session and pages the
 * wizard.
 *
 * @namespace com.financialplanner.csvimportwizard.controller
 */
export default class CsvImportWizard extends BasePageController {
  private _cardColumn: CardColumnVisibility | null = null;
  private readonly _dialogs = new DialogManager(this);
  private readonly _messages = new Messaging(this);
  private _selectedRows: Context[] = [];
  private _service!: CsvImportWizardService;
  private _session: Context | null = null;

  /**
   * Initialises the UI-state model, the data-access service and the drop zone.
   */
  public onInit(): void {
    super.onInit();
    const view = this.getView() as View;
    this.setModel(new JSONModel({ cardId: "", openImport: false, files: [], fileNames: "", summary: null }), "ui");
    this._service = new CsvImportWizardService(this.getAppComponent().getModel() as ODataModel);
    view.addEventDelegate({ onAfterRendering: () => this._attachDropZone() });
  }

  /**
   * Opens the create dialog for a vendor.
   */
  public onActionNewVendorPress(): void {
    this._openCreateDialog(CREATE_DIALOG.VENDOR);
  }

  /**
   * Opens the create dialog for a purchase type, which takes a category too.
   */
  public onActionNewPurchaseTypePress(): void {
    this._openCreateDialog(CREATE_DIALOG.PURCHASE_TYPE);
  }

  /**
   * Opens the create dialog for an earning category.
   */
  public onActionNewEarningCategoryPress(): void {
    this._openCreateDialog(CREATE_DIALOG.EARNING_CATEGORY);
  }

  /**
   * Copies the first selected row's categorization onto the other selected rows.
   */
  public onActionApplySelectedPress(): void {
    if (this._selectedRows.length < 2) {
      this._messages.showWarning("msgSelectAtLeastTwo");
      return;
    }
    void this._service
      .applyCategorization(this._session as Context, this._selectedRows)
      .catch((error: Error) => this._messages.showWarning("msgRefused", [error.message]));
  }

  /**
   * Closes the create dialog without creating anything.
   */
  public onButtonCancelCreatePress(): void {
    this._dialogs.close(DIALOG.CREATE.ID);
  }

  /**
   * Creates the reference entry the dialog names, then re-reads the value helps.
   * @param event the press event of the dialog's Create button
   */
  public onButtonConfirmCreatePress(event: Button$PressEvent): void {
    const state = this._dialogs.readModel(event, DIALOG.CREATE.MODEL).getData() as CreateDialogState;
    const name = state.name.trim();
    if (!name || (state.needsCategory && !state.categoryId)) {
      this._messages.showWarning("msgNameRequired");
      return;
    }
    void this._service
      .createReference(state.entitySet, name, state.needsCategory ? state.categoryId : undefined)
      .then(() => {
        this._messages.showToast("msgReferenceCreated");
        this._dialogs.close(DIALOG.CREATE.ID);
      })
      .catch(() => this._messages.showError("msgReferenceCreateFailed"));
  }

  /**
   * Moves from the review to the confirm step.
   */
  public onButtonContinueReviewPress(): void {
    this._openStep(WIZARD_STEP.CONFIRM);
  }

  /**
   * Discards the card's open import, then lets Step 1 continue.
   */
  public onButtonDiscardImportPress(): void {
    this._dialogs.close(DIALOG.RESUME.ID);
    void this._deleteOpenSession().catch((error: Error) => this._messages.showWarning("msgRefused", [error.message]));
  }

  /**
   * Opens a session from the selected card and files and moves to the review.
   */
  public onButtonParseReviewPress(): void {
    const uiState = this._getUiModel();
    void this._service
      .startImport(uiState.getProperty("/cardId") as string, uiState.getProperty("/files") as UploadFile[])
      .then(session => this._openSession(session))
      .catch((error: Error) => this._messages.showWarning("msgRefused", [error.message]));
  }

  /**
   * Binds the page to the card's open import and reopens its step.
   */
  public onButtonResumeImportPress(): void {
    this._dialogs.close(DIALOG.RESUME.ID);
    void this._findOpenSession().then(session => (session ? this._openSession(session) : undefined));
  }

  /**
   * Saves the session and shows the post-import summary.
   */
  public onButtonSaveImportPress(): void {
    void this._service
      .saveImport(this._session as Context)
      .then(summary => this._showSummary(summary))
      .catch((error: Error) => this._messages.showWarning("msgRefused", [error.message]));
  }

  /**
   * Re-reads the session after an edit of a row's date, description, amount or
   * card, which the server re-evaluates and may move to the duplicates.
   */
  public onComboBoxCardChange(): void {
    void this._service.refreshReview(this._session as Context);
  }

  /**
   * Reads the picked files into the pending upload.
   * @param event the FileUploader change event carrying the files
   */
  public onFileUploaderChange(event: FileUploader$ChangeEvent): void {
    void this._addFiles([...((event.getParameter("files") ?? []) as unknown as File[])]);
  }

  /**
   * Re-reads the session after a row edit the server re-evaluates.
   */
  public onInputRowValueChange(): void {
    void this._service.refreshReview(this._session as Context);
  }

  /**
   * Remembers the selected card and offers to resume its open import.
   * @param event the card table's selection-change event
   */
  public onTableImportCardsSelectionChange(event: Table$SelectionChangeEvent): void {
    const [card] = event.getSource().getSelectedContexts();
    const openImport = card?.getProperty("openImportState") === SESSION_STATE.OPEN;
    this._setUiProperty("/cardId", card?.getProperty("ID") ?? "");
    this._setUiProperty("/openImport", openImport);
    if (openImport) {
      void this._dialogs.open(DIALOG.RESUME.FRAGMENT);
    }
  }

  /**
   * Remembers the New rows Apply to Selected acts on.
   * @param event the New table's selection-change event
   */
  public onTableNewRowsSelectionChange(event: Table$SelectionChangeEvent): void {
    this._selectedRows = event.getSource().getSelectedContexts();
  }

  /**
   * Records the step the user navigated to, so Resume reopens there.
   * @param event the wizard's navigation-change event
   */
  public onWizardImportNavigationChange(event: Wizard$NavigationChangeEvent): void {
    const step = CONTROL_ID.STEPS.indexOf((event.getParameter("step") as WizardStep).getId().split("--").pop() as never);
    void this._writeStep(step + 1);
  }

  /**
   * Reads files into the pending upload; one unreadable file stops the lot.
   * @param files the picked or dropped files
   * @returns resolves once read
   */
  private async _addFiles(files: File[]): Promise<void> {
    const read = await Promise.all(files.map(file => file.text().then(content => ({ name: file.name, content }))))
      .catch(() => null);
    if (!read) {
      this._messages.showError("msgFileUnreadable");
      return;
    }
    const merged = [...(this._getUiModel().getProperty("/files") as UploadFile[]), ...read];
    this._setUiProperty("/files", merged);
    this._setUiProperty("/fileNames", merged.map(file => file.name).join(", "));
  }

  /**
   * Deletes the selected card's open import, if it is still there.
   * @returns resolves once discarded, or once the user is told it is gone
   */
  private async _deleteOpenSession(): Promise<void> {
    const session = await this._findOpenSession();
    if (!session) {
      return;
    }
    await this._service.deleteImport(this._service.bindSession(session.ID));
    this._setUiProperty("/openImport", false);
    this._messages.showToast("msgImportDiscarded");
  }

  /**
   * Finds the selected card's open import. It can be gone since the card was
   * picked, saved or discarded in another tab, and then the user is told so.
   * @returns the session, or null when the card has none open
   */
  private async _findOpenSession(): Promise<SessionRef | null> {
    const session = await this._service.findOpenSession(this._getUiModel().getProperty("/cardId") as string);
    if (!session) {
      this._messages.showWarning("msgImportGone");
    }
    return session;
  }

  /**
   * Reads the page's UI-state model.
   * @returns the model
   */
  private _getUiModel(): JSONModel {
    return this.getModel("ui") as JSONModel;
  }

  /**
   * Opens the create dialog with a fresh name.
   * @param kind the entity to create
   * @param kind.ENTITY_SET its entity set
   * @param kind.TITLE_KEY its dialog title's key
   * @param kind.NEEDS_CATEGORY whether it takes a purchase category
   */
  private _openCreateDialog(kind: { ENTITY_SET: string; TITLE_KEY: string; NEEDS_CATEGORY: boolean }): void {
    const state: CreateDialogState = {
      title: this.getText(kind.TITLE_KEY),
      entitySet: kind.ENTITY_SET,
      needsCategory: kind.NEEDS_CATEGORY,
      name: "",
      categoryId: "",
    };
    void this._dialogs.openWithModel(DIALOG.CREATE.FRAGMENT, DIALOG.CREATE.MODEL, state);
  }

  /**
   * Binds the page to a session, shows or hides the Card column, and opens the session's step.
   * @param session the session's id and step
   * @returns resolves once the page shows the step
   */
  private async _openSession(session: SessionRef): Promise<void> {
    this._session = this._service.bindSession(session.ID);
    (this.getView() as View).setBindingContext(this._session);
    this._cardColumn ??= new CardColumnVisibility(this.byId(CONTROL_ID.NEW_TABLE) as unknown as Table);
    await this._cardColumn.applyVisibility(Boolean(await this._session.requestProperty("showCardColumn")));
    this._openStep(Math.max(session.wizardStep, WIZARD_STEP.REVIEW));
  }

  /**
   * Pages the wizard to a step and records it on the session.
   * @param step the step, 1 to 3
   */
  private _openStep(step: number): void {
    const wizard = this.byId(CONTROL_ID.WIZARD) as Wizard;
    wizard.discardProgress(this.byId(CONTROL_ID.STEPS[0]) as WizardStep, false);
    for (let index = 1; index < step; index++) {
      wizard.nextStep();
    }
    void this._writeStep(step);
  }

  /**
   * Writes the step to the bound session, if one is bound.
   * @param step the step, 1 to 3
   * @returns resolves once written
   */
  private async _writeStep(step: number): Promise<void> {
    if (this._session) {
      await this._service.updateWizardStep(this._session, step);
    }
  }

  /**
   * Writes one UI-state property.
   * @param path the property path
   * @param value the value
   */
  private _setUiProperty(path: string, value: unknown): void {
    this._getUiModel().setProperty(path, value);
  }

  /**
   * Shows the post-import summary.
   * @param summary the save's summary
   */
  private _showSummary(summary: ImportSummary): void {
    this._setUiProperty("/summary", {
      transactionCount: summary.transactionCount,
      totalAmount: summary.totalAmount.toFixed(2),
      topVendorName: formatter.formatVendorName(summary.topVendorName),
      newVendorNames: formatter.formatVendorName(summary.newVendorNames.join(", ")),
    });
    this._messages.showToast("msgImportComplete");
  }

  /**
   * Accepts files dropped on the drop zone, once per rendering.
   */
  private _attachDropZone(): void {
    const zone = this.byId(CONTROL_ID.DROP_ZONE)?.getDomRef() as HTMLElement | null | undefined;
    if (!zone || zone.dataset.dropWired) {
      return;
    }
    zone.dataset.dropWired = "true";
    zone.addEventListener("dragover", event => event.preventDefault());
    zone.addEventListener("drop", event => {
      event.preventDefault();
      void this._addFiles([...(event.dataTransfer?.files ?? [])]);
    });
  }
}
