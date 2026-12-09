// Shapes the planning dialog reads from the page and keeps while it is open.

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

export interface StoryRow {
  storyId: string;
  fricewType: string;
  description: string;
  shipsUi: boolean | null;
  duplicate?: boolean;
}

export interface SprintStory {
  storyId: string;
  fricewType: string;
  description: string;
  shipsUi: boolean | null;
}

export interface SprintPlan {
  name: string;
  goal: string;
  branch: string;
  stories: SprintStory[];
}

export interface PlanSprintDefaults {
  name: string;
  goal: string;
  branch: string;
}

export interface PlanningDialogData extends PlanSprintDefaults {
  mode: string;
  targetId: string | null;
  targets: PlanningInitiative[];
  rows: StoryRow[];
  openWork: PriorSprintOpenItem[];
}
