// Shapes of the Project View test fakes and the journey's page object.

import type formatter from "com/lifeos/projecttracker/projectview/model/formatter";
import type ManagedObject from "sap/ui/base/ManagedObject";
import type JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import type Opa5 from "sap/ui/test/Opa5";

export interface ListRead {
  path: string;
  start: number | undefined;
  length: number | undefined;
}

export interface FakeODataModel {
  model: ODataModel;
  reads: ListRead[];
  rejectNextRead(message: string): void;
}

export interface FakeView {
  bindingContexts: Context[];
  getModel(name?: string): JSONModel | undefined;
  setBindingContext(context: Context): void;
  setModel(model: JSONModel, name?: string): void;
}

export interface ControllerHarness {
  frameworkInits: number;
  view: FakeView;
  restore(): void;
}

export type FormatterHost = ManagedObject &
  Pick<
    typeof formatter,
    | "formatGateSubheader"
    | "formatHealthText"
    | "formatIncompleteWorkText"
    | "formatInitiativeStatusText"
    | "formatKindText"
    | "formatStageText"
    | "formatStatusText"
    | "formatTierText"
  >;

export interface FakeOperation {
  path: string;
  parameters: Map<string, unknown>;
  invokeCount: number;
  setParameter(name: string, value: unknown): FakeOperation;
  invoke(): Promise<void>;
}

export interface OperationHarness {
  model: ODataModel;
  operations: FakeOperation[];
  page: Context;
  readRereadCount(): number;
  readSideEffects(): unknown[];
  rejectInvoke(message: string): void;
  resolveInvoke(): void;
}

export interface ProjectViewAssertions {
  checkWorkspaceTitle(name: string): void;
  checkNextActionLabels(status: string, kind: string, tier: string): void;
  checkNextActionAttributes(
    stageTitle: string,
    stageText: string,
    driverTitle: string,
  ): void;
  checkReadSucceeded(): void;
  checkTableColumns(header: string, columns: readonly string[]): void;
  checkTableCellIcons(header: string, icons: readonly string[]): void;
  checkTableCellTexts(header: string, texts: readonly string[]): void;
  checkTableRowCount(id: string, count: number): void;
  checkFocusEmpty(): void;
  checkFocusSaved(text: string, savedAfter: number): void;
  checkCompletionDialogClosed(): void;
  checkCompletionWarning(warning: string): void;
  checkNarrativeEntryStored(kind: string, text: string): void;
  checkSprintUnchanged(name: string, status: string): void;
}

export interface ProjectViewActions {
  writeFocusText(text: string): void;
  saveFocus(): void;
  cancelCompletion(): void;
  openCompletionDialog(): void;
  openNarrativeEntryDialog(): void;
  selectNarrativeKind(kind: string): void;
  saveNarrativeEntry(): void;
  writeNarrativeText(text: string): void;
}

export interface JourneyThen extends Opa5 {
  onTheProjectViewPage: ProjectViewAssertions;
}

export interface JourneyWhen extends Opa5 {
  onTheProjectViewPage: ProjectViewActions;
}
