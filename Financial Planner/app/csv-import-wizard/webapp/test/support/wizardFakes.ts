// Drives the CsvImportWizard controller with no FE runtime or backend. Every service
// method is stubbed, and the OData model throws on use, so a call the harness forgot
// fails by name instead of as a TypeError the controller would show as a refusal.

import CsvImportWizard from "com/financialplanner/csvimportwizard/controller/CsvImportWizard.controller";
import CardColumnVisibility from "com/financialplanner/csvimportwizard/model/CardColumnVisibility";
import CsvImportWizardService from "com/financialplanner/csvimportwizard/model/CsvImportWizardService";
import type {
  CreateDialogState,
  ImportSummary,
  SessionRef,
  UploadFile,
} from "com/financialplanner/csvimportwizard/model/types";
import DialogManager from "com/lifeos/shared/DialogManager";
import Messaging from "com/lifeos/shared/Messaging";
import PageController from "sap/fe/core/PageController";
import type { Table$SelectionChangeEvent } from "sap/fe/macros/table/Table";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type { FileUploader$ChangeEvent } from "sap/ui/unified/FileUploader";

import type { WizardCalls, WizardHarness } from "./types";

/**
 * Builds the controller on a fake view whose card has the given open import,
 * then runs its init. Call restore() in afterEach: the prototypes are shared.
 * @param openSession what findOpenSession answers for the selected card
 * @returns the harness
 */
export const buildWizardHarness = (openSession: SessionRef | null): WizardHarness => {
  const calls: WizardCalls = {
    appliedRows: [],
    boundSessions: [],
    closedDialogs: [],
    createdReferences: [],
    deletedImports: 0,
    errors: [],
    refreshedSessions: [],
    startedCards: [],
    toasts: [],
    warnings: [],
  };
  const saveState: { summary: object } = { summary: {} };
  const outcomes: {
    start: SessionRef | Error;
    apply?: Error;
    create?: Error;
    dialog: CreateDialogState | object;
  } = { start: new Error("startImport was not stubbed"), dialog: {} };
  const service = CsvImportWizardService.prototype;
  const messaging = Messaging.prototype;
  const dialogs = DialogManager.prototype;
  const page = PageController.prototype;
  const cardColumn = CardColumnVisibility.prototype;
  const originals = {
    applyCategorization: service.applyCategorization,
    createReference: service.createReference,
    startImport: service.startImport,
    findOpenSession: service.findOpenSession,
    bindSession: service.bindSession,
    deleteImport: service.deleteImport,
    refreshReview: service.refreshReview,
    saveImport: service.saveImport,
    updateWizardStep: service.updateWizardStep,
    showError: messaging.showError,
    showToast: messaging.showToast,
    showWarning: messaging.showWarning,
    close: dialogs.close,
    readModel: dialogs.readModel,
    onInit: page.onInit,
    applyVisibility: cardColumn.applyVisibility,
  };
  service.startImport = (cardInstanceId: string, _files: UploadFile[]) => {
    calls.startedCards.push(cardInstanceId);
    return outcomes.start instanceof Error ? Promise.reject(outcomes.start) : Promise.resolve(outcomes.start);
  };
  service.applyCategorization = (_session: Context, rows: Context[]) => {
    calls.appliedRows.push(rows.map(row => row.getProperty("ID") as string));
    return outcomes.apply ? Promise.reject(outcomes.apply) : Promise.resolve();
  };
  service.createReference = (entitySet: string, name: string, categoryId?: string) => {
    calls.createdReferences.push([entitySet, name, categoryId]);
    return outcomes.create ? Promise.reject(outcomes.create) : Promise.resolve({ ID: "", name });
  };
  service.findOpenSession = () => Promise.resolve(openSession);
  service.bindSession = (sessionId: string) => {
    calls.boundSessions.push(sessionId);
    const session: Record<string, unknown> = { getPath: () => sessionId };
    session.requestProperty = () => Promise.resolve(false);
    return session as unknown as Context;
  };
  service.deleteImport = () => {
    calls.deletedImports += 1;
    return Promise.resolve();
  };
  service.refreshReview = (session: Context | null) => {
    calls.refreshedSessions.push(session ? session.getPath() : "no session");
    return Promise.resolve();
  };
  service.saveImport = () => Promise.resolve(saveState.summary as ImportSummary);
  service.updateWizardStep = () => Promise.resolve();
  messaging.showError = (key: string) => {
    calls.errors.push(key);
  };
  messaging.showToast = (key: string) => {
    calls.toasts.push(key);
  };
  messaging.showWarning = (key: string, args?: string[]) => {
    calls.warnings.push([key, args]);
  };
  dialogs.close = (dialogId: string) => {
    calls.closedDialogs.push(dialogId);
  };
  dialogs.readModel = () => new JSONModel(outcomes.dialog);
  page.onInit = () => undefined;
  cardColumn.applyVisibility = () => Promise.resolve();
  const models = new Map<string, unknown>();
  const view = {
    getModel: (name?: string) => models.get(name ?? ""),
    setModel: (model: unknown, name?: string) => models.set(name ?? "", model),
    setBindingContext: () => undefined,
    addEventDelegate: () => undefined,
  };
  const wizard: Record<string, unknown> = {};
  wizard.discardProgress = () => undefined;
  wizard.nextStep = () => undefined;
  const controller = new CsvImportWizard("CsvImportWizard");
  // The prototype's onInit is this page's own init; the instance's needs a live
  // AppComponent the harness does not boot.
  Object.assign(controller, {
    getView: () => view,
    getAppComponent: () => ({ getModel: () => buildThrowingModel() }),
    onInit: CsvImportWizard.prototype.onInit,
  });
  (controller as unknown as Record<string, unknown>).byId = () => wizard;
  controller.onInit();
  return {
    controller,
    calls,
    readUiProperty: (path: string) => (models.get("ui") as JSONModel).getProperty(path),
    stubSaveSummary: (summary: object) => {
      saveState.summary = summary;
    },
    stubStartOutcome: (outcome: SessionRef | Error) => {
      outcomes.start = outcome;
    },
    stubApplyOutcome: (refusal?: Error) => {
      outcomes.apply = refusal;
    },
    stubCreateOutcome: (refusal?: Error) => {
      outcomes.create = refusal;
    },
    stubCreateDialogState: (dialogState: CreateDialogState) => {
      outcomes.dialog = dialogState;
    },
    restore: () => {
      Object.assign(service, {
        applyCategorization: originals.applyCategorization,
        createReference: originals.createReference,
        startImport: originals.startImport,
        findOpenSession: originals.findOpenSession,
        bindSession: originals.bindSession,
        deleteImport: originals.deleteImport,
        refreshReview: originals.refreshReview,
        saveImport: originals.saveImport,
        updateWizardStep: originals.updateWizardStep,
      });
      Object.assign(messaging, {
        showError: originals.showError,
        showToast: originals.showToast,
        showWarning: originals.showWarning,
      });
      dialogs.close = originals.close;
      dialogs.readModel = originals.readModel;
      page.onInit = originals.onInit;
      cardColumn.applyVisibility = originals.applyVisibility;
    },
  };
};

/**
 * Builds an OData model stand-in that throws on any member read, so a service method
 * the harness forgot to stub fails with its own name instead of a TypeError the
 * controller's catch would turn into the very refusal warning a test asserts.
 * @returns the model
 */
const buildThrowingModel = (): object =>
  new Proxy(
    {},
    {
      get: (_target, member) => {
        throw new Error(`The harness OData model was used: ${String(member)}`);
      },
    },
  );

/**
 * Builds a macros Table selection-change event carrying rows that hold only an ID,
 * as the card table and the New table hand them over.
 * @param rowIds the selected rows' ids, in selection order
 * @returns the event
 */
export const buildSelectionEvent = (rowIds: readonly string[]): Table$SelectionChangeEvent =>
  ({
    getSource: () => ({
      getSelectedContexts: () =>
        rowIds.map(rowId => ({ getProperty: (name: string) => (name === "ID" ? rowId : undefined) })),
    }),
  }) as unknown as Table$SelectionChangeEvent;

/**
 * Builds the FileUploader change event for the given picked files.
 * @param files the files, in pick order
 * @returns the event
 */
export const buildFileChangeEvent = (files: File[]): FileUploader$ChangeEvent =>
  ({ getParameter: () => files }) as unknown as FileUploader$ChangeEvent;

/**
 * Builds a picked file whose text() read yields the given content.
 * @param file the file's name and content
 * @param file.name its name
 * @param file.content its text
 * @returns the picked file
 */
export const buildReadableFile = (file: { name: string; content: string }): File =>
  new File([file.content], file.name);

/**
 * Builds a picked file whose text() read fails, as a file removed after the pick does.
 * @param name its name
 * @returns the picked file
 */
export const buildUnreadableFile = (name: string): File => {
  const file = new File([], name);
  (file as unknown as Record<string, unknown>).text = () => Promise.reject(new Error("unreadable"));
  return file;
};

/**
 * Lets the controller's fire-and-forget promises settle.
 * @returns resolves on the next macrotask
 */
export const flushPromises = (): Promise<void> =>
  new Promise(resolve => {
    setTimeout(resolve, 0);
  });

/**
 * Polls until the check holds: a File read lands later than one macrotask.
 * @param check what must hold
 * @returns resolves once it holds, or after a second so the test's assertion reports it
 */
export const waitUntil = async (check: () => boolean): Promise<void> => {
  for (let attempt = 0; attempt < 100 && !check(); attempt++) {
    await new Promise(resolve => {
      setTimeout(resolve, 10);
    });
  }
};
