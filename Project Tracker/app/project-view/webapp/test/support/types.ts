// Shapes of the Project View test fakes and the journey's page object.

import type ChainFlow from "com/lifeos/projecttracker/projectview/model/ChainFlow";
import type ChainRoute from "com/lifeos/projecttracker/projectview/model/ChainRoute";
import type JSONModel from "sap/ui/model/json/JSONModel";
import type MessageType from "sap/ui/core/message/MessageType";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import type formatter from "com/lifeos/projecttracker/projectview/model/formatter";
import type ManagedObject from "sap/ui/base/ManagedObject";
import type Opa5 from "sap/ui/test/Opa5";

export type FormatterHost = ManagedObject & Pick<typeof formatter, "formatTierText">;

export interface HashWrite {
  hash: string;
  direction: string;
}

export interface ChainRouteHarness {
  route: ChainRoute;
  writes: HashWrite[];
}

/** ChainFlow over recording controls: every binding lands in one timeline. */
export interface ChainFlowHarness {
  flow: ChainFlow;
  page: Context;
  chain: JSONModel;
  timeline: string[];
  hashWrites: HashWrite[];
  countStoryReads(): number;
  addStory(row: { ID: string; story: string }): void;
  resolveHeld(failure?: string): void;
}

/** One page table as the journey expects it: its macro id, columns and rows. */
export interface TableExpectation {
  id: string;
  columns: readonly string[];
  rows: number;
}

/** One planning-dialog story row as typed; a null Ships UI is left as its type sets it. */
export interface PlanningRowFields {
  storyId: string;
  fricewType: string;
  description: string;
  shipsUi: boolean | null;
}

/** One stored story of a sprint: its ID and position. */
export interface StoredStory {
  storyId: string;
  position: number;
}

export interface ProjectViewAssertions {
  checkWorkspaceTitle(name: string): void;
  checkReadSucceeded(): void;
  checkNextActionTier(tier: string): void;
  checkGateTile(): void;
  checkTableContract(table: TableExpectation): void;
  checkTableRowCount(table: TableExpectation, count: number): void;
  checkTableShowsText(table: TableExpectation, text: string): void;
  checkStoriesInOrder(stories: readonly string[], sprint: string): void;
  checkStatusCells(table: TableExpectation, cells: readonly string[]): void;
  checkFieldStatus(id: string, cells: readonly string[]): void;
  checkChainBoundToStory(): void;
  checkNoMessages(): void;
  checkChainHeader(
    values: readonly (string | null)[],
    labels: readonly string[],
  ): void;
  checkChainNeverRecorded(recorded: boolean): void;
  checkSubtasksShown(shown: boolean): void;
  checkStoryInRoute(storyRef: string): void;
  checkDialogOpen(action: string): void;
  checkDialogClosed(action: string): void;
  checkNoActionDialogs(actions: readonly string[]): void;
  checkParameterValue(field: string, value: string | null): void;
  checkParametersBlocked(blocked: readonly string[], free: readonly string[]): void;
  checkValueList(action: string, field: string, names: readonly string[]): void;
  checkFocusSaved(text: string): void;
  checkPageKept(): void;
  checkSprintName(name: string): void;
  checkNoPageNotice(): void;
  checkPlanningDialog(mode: string, name: string, branch: string): void;
  checkPlanningRows(count: number): void;
  checkPlanningTarget(mode: string, sprint: string): void;
  checkPlanningNotice(story: string, sprint: string): void;
  checkPlanningNoticeHidden(): void;
  checkRowRemovalHidden(index: number): void;
  checkShipsUiTicked(index: number): void;
  checkShipsUiUnset(index: number): void;
  checkStoryIdTaken(index: number): void;
  checkPlanningRefused(texts: readonly string[]): void;
  checkPlanningOpen(open: boolean): void;
  checkCompletionOpen(open: boolean): void;
  checkMergeCommitRefused(text: string): void;
  checkCompletionWarning(stories: readonly string[]): void;
  checkCompletionWarningOmits(story: string): void;
  checkNoRequestSent(): void;
  checkNoMessageBox(): void;
  checkWarningBox(texts: readonly string[]): void;
  checkToast(text: string): void;
  checkMessageNotKept(text: string): void;
  checkActivityCount(kind: string, count: number): void;
  checkStoriesStored(sprint: string, stories: readonly StoredStory[]): void;
}

export interface ProjectViewActions {
  saveViewContext(): void;
  countRequests(): void;
  selectTableRow(table: TableExpectation, text: string): void;
  openActionDialog(buttonId: string, action: string): void;
  confirmActionDialog(action: string): void;
  cancelActionDialog(action: string): void;
  closeMessageDialog(): void;
  openValueList(field: string): void;
  selectValue(action: string, field: string, code: string): void;
  writeParameter(field: string, text: string): void;
  openPlanningDialog(buttonId: string): void;
  addStoryRow(): void;
  writeSprint(name: string, branch: string): void;
  writeStoryId(index: number, storyId: string): void;
  clearStoryId(index: number): void;
  writeStoryRow(index: number, row: PlanningRowFields): void;
  moveStoryRow(fromIndex: number, toIndex: number): void;
  submitPlanning(): void;
  cancelPlanning(): void;
  openCompletionDialog(): void;
  writeCompletion(mergeCommit: string, tag: string): void;
  confirmCompletion(): void;
  cancelCompletion(): void;
}

export interface JourneyThen extends Opa5 {
  onTheProjectViewPage: ProjectViewAssertions;
}

export interface JourneyWhen extends Opa5 {
  onTheProjectViewPage: ProjectViewActions;
}

/** One bound operation the service built: its path, its parameters and how often it ran. */
export interface FakeOperation {
  path: string;
  parameters: Map<string, unknown>;
  invokeCount: number;
  setParameter(name: string, value: unknown): FakeOperation;
  invoke: () => Promise<void>;
}

/** The service write harness: the model, the page row, and what each recorded. */
export interface OperationHarness {
  model: ODataModel;
  page: Context;
  operations: FakeOperation[];
  reads: Array<{ path: string; parameters: Record<string, unknown>; requests: number }>;
  sideEffects: unknown[][];
  countRefreshes(): number;
  rejectInvoke(message: string): void;
  resolveInvoke(warnings?: string[]): void;
  rejectSideEffects(): void;
  addPendingWarnings(warnings: string[]): void;
  addOtherMessage(text: string, type: MessageType): void;
  readMessageTexts(): string[];
  restore(): void;
}
