/** A Task row as the status derivation reads it, with its own stored kind. */
export interface ChainTaskRow {
  ID: string;
  milestone_ID: string;
  status_code: string;
  stepKind: string;
}

/** The payload a Defect create or update carries. */
export interface DefectPayload {
  ID?: string;
  number?: number | null;
  workspace_ID?: string;
  milestone_ID?: string | null;
  initiative_ID?: string | null;
}

/** The payload an Initiative create or update carries. */
export interface InitiativePayload {
  ID?: string;
  name?: string;
  status_code?: string;
  mergeCommit?: string | null;
  tag?: string | null;
  workspace_ID?: string;
}

/** The payload a Milestone create or update carries. */
export interface MilestonePayload {
  ID?: string;
  storyId?: string;
  initiative_ID?: string;
  fricewType_code?: string | null;
  shipsUi?: boolean;
  /** Create-only and never stored: true means the story was created Done. */
  createdDone?: boolean;
}

/** One code-list entry: the code a row stores and the name it displays. */
export interface CodeNameRow {
  code: string;
  name: string;
}

/** A methodology library step, as chain instantiation reads it. */
export interface LibraryStepRow {
  code: string;
  kind_code: string;
  conditional: string | null;
  parent_code: string | null;
  position: number;
  requiresHuman: boolean;
}

/** A materialised stage, as instantiation writes it. */
export interface TaskInsertRow {
  ID: string;
  step_code: string;
  kind_code: string;
  position: number;
  requiresHuman: boolean;
  status_code: string;
  milestone_ID: string;
}

/** A materialised workflow step, as instantiation writes it. */
export interface SubtaskInsertRow {
  step_code: string;
  kind_code: string;
  position: number;
  requiresHuman: boolean;
  status_code: string;
  task_ID: string;
}

/** A Milestone row carrying the derived status filled on read. */
export interface MilestoneRow {
  ID: string;
  status?: string | null;
  statusText?: string | null;
  statusCriticality?: number | null;
  taskCount?: number;
  health?: string | null;
}

/** The payload a TestRun create or update carries. */
export interface TestRunPayload {
  ID?: string;
  task_ID?: string | null;
  initiative_ID?: string | null;
  total?: number | null;
  passed?: number | null;
  failed?: number | null;
  pending?: number | null;
}

/** A stage as the next-action engine reads it: its code, state, kind and place in the chain. */
export interface StageFacts {
  step_code: string;
  status_code: string;
  stepKind: string;
  stepPosition: number;
}

/** A story as the candidate selector reads it: where it sits, and its stages. */
export interface CandidateStory<T extends StageFacts = StageFacts> {
  initiativePosition: number;
  milestonePosition: number;
  tasks: T[];
}

/** The engine's answer: the winning story, the stage within it, and the story's tier. */
export interface CandidateResolution<S extends CandidateStory> {
  story: S;
  task: S["tasks"][number];
  tier: number;
}

/** One stage of a workspace with everything the project-view sections render or order by. */
export interface StageFactRow extends StageFacts {
  ID: string;
  milestone_ID: string;
  requiresHuman: boolean;
  completedAt: string | null;
  statusName: string;
  stepName: string;
  stepDescription: string;
  driver: string;
  storyId: string;
  milestonePosition: number;
  initiativePosition: number;
  workspaceId: string;
  workspaceSlug: string;
  statusCriticality: number;
  kindCriticality: number;
}

/** One story's chain as the project-view sections rank it. */
export interface StoryStages extends CandidateStory<StageFactRow> {
  milestoneId: string;
}

/** The project view's flat next-action elements. */
export interface NextActionFields {
  nextActionStory: string;
  nextActionStepCode: string;
  nextActionLabel: string;
  nextActionDescription: string;
  nextActionKind: string;
  nextActionKindCriticality: number;
  nextActionDriver: string;
  nextActionRequiresHuman: boolean;
  nextActionStatus: string;
  nextActionStatusText: string;
  nextActionStatusCriticality: number;
  nextActionTier: number;
}

/** A project-view row as its after-READ handler sees it, the two sections present only when expanded. */
export interface ProjectViewRow {
  ID?: string;
  taskQueue?: QueueItemRow[];
  recentCompletions?: CompletedItemList;
  [element: string]: unknown;
}

/** An open task queue row; the tier and blocker are filled on read. */
export interface QueueItemRow {
  ID: string;
  tier?: number | null;
  blockerStepCode?: string | null;
  [element: string]: unknown;
}

/** A recently completed row; the completer is filled on read. */
export interface CompletedItemRow {
  ID: string;
  completedBy?: string | null;
  [element: string]: unknown;
}

/** A read's recently completed rows, with the total a counted read carries. */
export type CompletedItemList = CompletedItemRow[] & { $count?: number };

/** A stage completion event as the completer lookup reads it. */
export interface CompletionEventRow {
  target: string;
  actor_code: string;
}

/** The page a section read asked for, lifted off the query so the rows can be ranked whole first. */
export interface SectionPage {
  top?: number;
  skip: number;
}

/** The slice of a section read's query that carries its page and its columns. */
export interface SectionQuery {
  SELECT?: {
    limit?: { rows?: { val?: number }; offset?: { val?: number } };
    columns?: { func?: string; as?: string }[];
    orderBy?: { implicit?: boolean }[];
  };
}

/** The one row a bare `$count` read returns in place of the section's rows. */
export interface SectionCountRow {
  $count: number;
}

/** Where one open stage lands in the queue, and what it carries there. */
export interface QueuePlacement {
  rank: number;
  position: number;
  tier: number | null;
  blockerStepCode: string | null;
}

/** A sprint as health reads it: never its status. */
export interface HealthInitiativeFact {
  ID: string;
  name: string;
  position: number;
}

/** A story as health reads it: never its derived status. */
export interface HealthMilestoneFact {
  ID: string;
  storyId: string;
  initiative_ID: string;
}

/** A materialised stage, with the kind frozen onto it at instantiation. */
export interface HealthTaskFact {
  ID: string;
  milestone_ID: string;
  step_code: string;
  status_code: string;
  stepKind: string;
}

/** A Defect, linked to a story or to a sprint. */
export interface HealthDefectFact {
  ID: string;
  title: string;
  severity_code: string;
  status_code: string;
  milestone_ID: string | null;
  initiative_ID: string | null;
}

/** A TestRun; a null task link is a bare run. Runs arrive newest first. */
export interface HealthTestRunFact {
  ID: string;
  task_ID: string | null;
  failed: number;
  linesPct: number | null;
  branchesPct: number | null;
}

/** An Activity row, addressed by its qualified target. */
export interface HealthActivityFact {
  target: string;
  occurredAt: string;
}

/** Everything one workspace's health is computed from. */
export interface HealthFacts {
  slug: string;
  initiatives: HealthInitiativeFact[];
  milestones: HealthMilestoneFact[];
  tasks: HealthTaskFact[];
  defects: HealthDefectFact[];
  testRuns: HealthTestRunFact[];
  activities: HealthActivityFact[];
}

/** One line of the reason walk. */
export interface HealthReasonLine {
  depth: number;
  signal: string;
  band: string;
  targetKind: string;
  target: string;
  detail: string;
}

/** The health engine's answer for one workspace. */
export interface HealthEvaluation {
  band: string;
  reasons: HealthReasonLine[];
  initiativeBands: Record<string, string>;
  milestoneBands: Record<string, string>;
}

/** One adverse signal found on a node, before it is placed in the walk. */
export interface HealthSignal {
  signal: string;
  band: string;
  detail: string;
  /** The defect's severity code, which the summary groups its count by. */
  severity?: string;
  stepCode?: string;
}

/** A node of the health tree: its own signals and its children, banded. */
export interface HealthNode {
  targetKind: string;
  target: string;
  band: string;
  signals: HealthSignal[];
  children: HealthNode[];
}

/** A workspace's health together with the one-line summary the header shows. */
export interface WorkspaceHealth extends HealthEvaluation {
  summary: string | null;
}

/** The sprint a workspace header names as current. */
export interface CurrentInitiativeRow {
  ID: string;
  name: string;
  status_code: string;
  statusCriticality: number;
}

/** The latest run in a workspace, with the sprint it describes resolved. */
export interface GateRunRow {
  total: number;
  passed: number;
  failed: number;
  linesPct: number | null;
  branchesPct: number | null;
  executedAt: string;
  initiativeName: string | null;
  taskInitiativeName: string | null;
}

/** A sprint row as the expanded header read carries it. */
export interface ExpandedInitiativeRow {
  ID: string;
  health?: string | null;
  milestones?: MilestoneRow[];
  [element: string]: unknown;
}

/** A stage row as the completion warning reads it. */
export interface OpenStageRow {
  storyId: string;
  workspaceSlug: string;
}

/** The narrative entry the header form submits. */
export interface NarrativeEntryInput {
  kind?: string | null;
  text?: string | null;
}

/** The git facts a completion submits. */
export interface CompletionFactsInput {
  mergeCommit?: string | null;
  tag?: string | null;
}

/** A signal that set a band, with the node it sits on. */
export interface HealthLeaf {
  target: string;
  signal: HealthSignal;
}

/** The banded tree, with every sprint's and story's band recorded on the way. */
export interface HealthTree {
  workspace: HealthNode;
  initiativeBands: Record<string, string>;
  milestoneBands: Record<string, string>;
}

/** The slice of a sprint or story read that says which columns it asked for. */
export interface HealthQuery {
  SELECT?: { columns?: (string | { ref?: string[] })[] };
}

/** One story row the planning dialog sends; a key left out arrives absent. */
export interface SprintStoryInput {
  storyId?: string | null;
  fricewType?: string | null;
  description?: string | null;
  shipsUi?: boolean | null;
}

/** The sprint facts and story rows Plan Sprint sends. */
export interface SprintPlanInput extends SprintStoryInput {
  name?: string | null;
  goal?: string | null;
  branch?: string | null;
}

/** What Plan Sprint's dialog opens with: the next sprint's name and its branch. */
export interface PlanSprintDefaults {
  name: string;
  branch: string;
}

/** One story of an Active sprint still holding a stage that is not Complete. */
export interface PriorSprintOpenItem {
  initiativeName: string;
  storyRef: string;
}

/** An open stage of an Active sprint, as the prior-sprint notice reads it. */
export interface OpenSprintStageRow {
  initiativeName: string;
  storyId: string;
  workspaceSlug: string;
}

/** The sprint Add Story targets, with what its refusal and log row need. */
export interface StoryTargetRow {
  status_code: string;
  workspaceId: string;
  slug: string;
}

/** The links a register row's scope or target cell is composed from. */
export interface RegisterLinkRow {
  ID: string;
  number?: number | null;
  rationale?: string | null;
  storyId: string | null;
  initiativeName: string | null;
  workspaceSlug: string;
}

/** A Defect as its table reads it: the text cells filled after the read. */
export interface DefectCellRow {
  ID: string;
  numberText?: string | null;
  scope?: string | null;
}

/** A Decision as its table reads it: the text cells filled after the read. */
export interface DecisionCellRow {
  ID: string;
  rationaleText?: string | null;
  targetText?: string | null;
}

/** The view's colours and composed text cells, derived from what the read filled. */
export interface ProjectViewPresentation {
  healthCriticality: number | null;
  gateCriticality: number | null;
  healthReasonsText: string | null;
  priorSprintOpenWorkText: string | null;
}
