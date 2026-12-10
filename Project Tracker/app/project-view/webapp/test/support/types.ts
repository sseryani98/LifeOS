// Shapes of the Project View test fakes and the journey's page object.

import type ChainRoute from "com/lifeos/projecttracker/projectview/model/ChainRoute";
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

/** One page table as the journey expects it: its macro id, columns and rows. */
export interface TableExpectation {
  id: string;
  columns: readonly string[];
  rows: number;
}

/** A story's four parameters as typed into a generated dialog. */
export interface StoryFields {
  storyId: string;
  fricewType: string;
  description: string;
  shipsUi: string;
}

export interface ProjectViewAssertions {
  checkWorkspaceTitle(name: string): void;
  checkReadSucceeded(): void;
  checkNextActionTier(tier: string): void;
  checkGateTile(): void;
  checkTableContract(table: TableExpectation): void;
  checkTableRowCount(table: TableExpectation, count: number): void;
  checkTableShowsText(table: TableExpectation, text: string): void;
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
  checkParameterValue(field: string, value: string | null): void;
  checkParametersBlocked(blocked: readonly string[], free: readonly string[]): void;
  checkValueList(action: string, field: string, names: readonly string[]): void;
  checkFocusSaved(text: string): void;
  checkPageKept(): void;
  checkSprintName(name: string): void;
  checkPriorSprintNotice(
    named: readonly string[],
    unnamed: readonly string[],
  ): void;
}

export interface ProjectViewActions {
  saveViewContext(): void;
  selectTableRow(table: TableExpectation, text: string): void;
  openActionDialog(buttonId: string, action: string): void;
  confirmActionDialog(action: string): void;
  cancelActionDialog(action: string): void;
  closeMessageDialog(): void;
  openValueList(field: string): void;
  selectValue(action: string, field: string, code: string): void;
  writeParameter(field: string, text: string): void;
  writeStory(story: StoryFields): void;
}

export interface JourneyThen extends Opa5 {
  onTheProjectViewPage: ProjectViewAssertions;
}

export interface JourneyWhen extends Opa5 {
  onTheProjectViewPage: ProjectViewActions;
}
