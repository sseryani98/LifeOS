import type CsvImportWizard from "com/financialplanner/csvimportwizard/controller/CsvImportWizard.controller";
import type { CreateDialogState, SessionRef } from "com/financialplanner/csvimportwizard/model/types";
import type Table from "sap/fe/macros/Table";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import type Opa5 from "sap/ui/test/Opa5";

/** A stored entity row the fake list binding filters and hands out. */
export type EntityRow = Record<string, unknown>;

/** One operation the service bound on the fake OData model. */
export interface BoundOperation {
  path: string;
  parent: Context | undefined;
  parameters: Record<string, unknown>;
  invokeCount: number;
}

/** A recorded bindList(...).create(...) call. */
export interface CreatedReference {
  entitySet: string;
  data: object;
}

/** A V4 ODataModel stand-in answering each bound path from a queue. */
export interface FakeODataModel {
  model: ODataModel;
  operations: BoundOperation[];
  creates: CreatedReference[];
  /** Invokes and refreshes in the order they happened, e.g. "invoke <path>", "refresh model". */
  events: string[];
  stubAnswer(path: string, ...results: unknown[]): void;
  stubFailure(path: string, message: string): void;
  stubEntities(entitySet: string, rows: readonly object[]): void;
}

/** A session context the page is bound to, recording the writes and refreshes it receives. */
export interface FakeSessionContext {
  context: Context;
  propertyWrites: [string, unknown][];
  sideEffectRequests: unknown[];
}

/** A table's sort and grouping, as its presentation variant's properties carry them. */
export interface TableOrdering {
  GroupBy?: unknown;
  SortOrder?: unknown;
}

/** A New-table macros Table stand-in holding the columns it shows and its ordering. */
export interface FakeMacroTable {
  table: Table;
  readVisibleColumns(): string[];
  readOrdering(): TableOrdering;
}

/** The app frame's window, whose File and event constructors its inputs accept. */
export type FrameWindow = Window & typeof globalThis;

/** The New tab's cleared count, row count, cleared total and progress, as shown. */
export interface ReviewProgress {
  CLEARED: string;
  NEW: string;
  CLEARED_AMOUNT: string;
  PERCENT: number;
}

/** The confirm step's four counts, as shown. */
export interface ConfirmCounts {
  TO_IMPORT: string;
  DUPLICATES_SKIPPED: string;
  EXCLUDED: string;
  PENDING_SKIPPED: string;
}

export interface CsvImportWizardActions {
  seedJourneyCards(): void;
  selectCardRow(holder: string): void;
  selectNewRow(amount: number): void;
  addUploadFile(name: string, content: string): void;
  addDroppedFile(name: string, content: string): void;
  runPageButton(buttonId: string): void;
  runDialogButton(buttonId: string): void;
  runNewTableAction(text: string): void;
  runRowAction(amount: number, text: string): void;
  writeRowValue(amount: number, path: string, text: string): void;
  writeExcludedCorrection(rowText: string, path: string, text: string): void;
  runExcludedRowAction(rowText: string, text: string): void;
  writeDialogName(text: string): void;
  openReviewTab(tabId: string): void;
  closeMessageBox(text: string): void;
}

export interface CsvImportWizardAssertions {
  checkTableColumns(macroId: string, headers: readonly string[]): void;
  checkColumnsKeptInRow(macroId: string, headers: readonly string[]): void;
  checkRowActionShown(macroId: string, text: string): void;
  checkReviewTableTools(macroId: string, title: string): void;
  checkNewRowsGrouped(description: string): void;
  checkCardImportState(holder: string, text: string): void;
  checkButtonEnabled(buttonId: string, enabled: boolean): void;
  checkFileNames(text: string): void;
  checkWizardProgress(step: number): void;
  checkTabCount(tabId: string, count: string): void;
  checkReviewProgress(progress: ReviewProgress): void;
  checkConfirmCounts(counts: ConfirmCounts): void;
  checkRowCardOptions(amount: number, cardId: string, optionIds: readonly string[]): void;
  checkRowCardHolders(amount: number, holderById: Readonly<Record<string, string>>): void;
  checkRowValue(amount: number, path: string, text: string): void;
  checkRowVendorOffered(amount: number, vendorName: string): void;
  checkRowEditable(amount: number, path: string, editable: boolean): void;
  checkMessageBoxShown(text: string): void;
  checkCreateDialog(title: string, needsCategory: boolean): void;
  checkDialogClosed(dialogId: string): void;
  checkResumeDialogOpen(title: string): void;
}

export interface JourneyWhen {
  onTheCsvImportWizardPage: CsvImportWizardActions;
}

export interface JourneyThen extends Opa5 {
  onTheCsvImportWizardPage: CsvImportWizardAssertions;
}

/** What the wizard controller did through its stubbed collaborators. */
export interface WizardCalls {
  /** The ids of the rows each applyCategorization call received, in selection order. */
  appliedRows: string[][];
  boundSessions: string[];
  /** The view-local id of each dialog the controller closed. */
  closedDialogs: string[];
  /** Each createReference call: entity set, name, category. */
  createdReferences: [string, string, string | undefined][];
  deletedImports: number;
  errors: string[];
  /** The card each startImport call opened a session for. */
  startedCards: string[];
  /** The path of the session each refreshReview call re-read. */
  refreshedSessions: string[];
  toasts: string[];
  warnings: [string, string[] | undefined][];
}


/** The wizard controller on a fake view, its recorded calls, and the stub restore. */
export interface WizardHarness {
  controller: CsvImportWizard;
  calls: WizardCalls;
  readUiProperty(path: string): unknown;
  /** Sets what the stubbed saveImport resolves with. */
  stubSaveSummary(summary: object): void;
  /** Sets what the stubbed startImport answers: the new session, or the refusal it rejects with. */
  stubStartOutcome(outcome: SessionRef | Error): void;
  /** Sets the refusal the stubbed applyCategorization rejects with; none resolves it. */
  stubApplyOutcome(refusal?: Error): void;
  /** Sets the refusal the stubbed createReference rejects with; none resolves it. */
  stubCreateOutcome(refusal?: Error): void;
  /** Sets the create dialog's state the controller reads off the Create press. */
  stubCreateDialogState(state: CreateDialogState): void;
  restore(): void;
}
