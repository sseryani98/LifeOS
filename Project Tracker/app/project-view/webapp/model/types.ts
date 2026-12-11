import type Event from "sap/ui/base/Event";
import type UI5Element from "sap/ui/core/Element";
import type Context from "sap/ui/model/odata/v4/Context";

export interface StoryRow {
  ID: string;
  story: string;
}

/** What ChainFlow needs of the page controller: its chain containers, by id. */
export interface ChainHost {
  byId(id: string): UI5Element | undefined;
}

export type SideEffectPath =
  | { $PropertyPath: string }
  | { $NavigationPropertyPath: string };

export type RowPressEvent = Event<{ bindingContext: Context }>;

export interface PlanningInitiative {
  ID: string;
  name: string;
  status_code: string;
  milestones: { storyId: string }[];
}

export interface PriorSprintOpenItem {
  initiativeName: string;
  storyRef: string;
}

export interface PlanningSource {
  currentInitiativeID: string | null;
  currentInitiativeName: string | null;
  initiatives: PlanningInitiative[];
  priorSprintOpenWork?: PriorSprintOpenItem[];
}

export interface SprintStory {
  storyId: string;
  fricewType: string;
  description: string;
  shipsUi: boolean | null;
}

export interface PlanningStoryRow extends SprintStory {
  duplicate?: boolean;
}

export interface SprintPlan {
  name: string;
  goal: string;
  branch: string;
  stories: SprintStory[];
}

export interface PlanningDefaults {
  name: string;
  goal: string;
  branch: string;
}

/** A refusal as a dialog shows it: the text no field carries, and each field's own text, "" for none. */
export interface DialogRefusal {
  refusal: string;
  fieldRefusals: Record<string, string>;
}

export interface DialogState extends DialogRefusal {
  busy: boolean;
}

export interface PlanningDialogData extends PlanningDefaults, DialogState {
  mode: string;
  targetId: string | null;
  targets: PlanningInitiative[];
  rows: PlanningStoryRow[];
  openWork: PriorSprintOpenItem[];
}

export interface CompletionDialogData extends DialogState {
  mergeCommit: string;
  tag: string;
}

/** One dialog write, resolving with the warnings it carried. */
export type DialogWrite = () => Promise<readonly string[]>;

/** Where a dialog write lands: the dialog it closes, its fields, its confirmation. */
export interface DialogOutcome {
  dialogId: string;
  fields: readonly string[];
  savedKey: string;
  savedArgs: string[];
}
