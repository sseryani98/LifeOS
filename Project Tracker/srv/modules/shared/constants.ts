/** Fully-qualified names of the service entities the handler layer touches. */
export const ENTITIES = {
  ACTIVITY: "TrackerService.Activities",
  ACTOR: "TrackerService.Actor",
  AREA: "TrackerService.Areas",
  COMPLETED_TASK_ITEM: "TrackerService.CompletedTaskItems",
  DEFECT: "TrackerService.Defects",
  DECISION: "TrackerService.Decisions",
  ENGAGEMENT: "TrackerService.Engagements",
  INITIATIVE: "TrackerService.Initiatives",
  MILESTONE: "TrackerService.Milestones",
  MILESTONE_STATUS: "com.lifeos.projecttracker.MilestoneStatus",
  METHODOLOGY_STEP: "TrackerService.MethodologySteps",
  PROJECT_VIEW: "TrackerService.ProjectView",
  SUBTASK: "TrackerService.Subtasks",
  TASK: "TrackerService.Tasks",
  TASK_QUEUE_ITEM: "TrackerService.TaskQueueItems",
  TEST_RUN: "TrackerService.TestRuns",
  WORKSPACE: "TrackerService.Workspaces",
} as const;

/** Code-list values the handler and verb layers branch on. */
export const CODES = {
  ACTIVITY_KINDS: {
    CHECKPOINT: "checkpoint",
    DECISION_RECORDED: "decisionRecorded",
    DEFECT_LOGGED: "defectLogged",
    DEFECT_RESOLVED: "defectResolved",
    FOCUS_CHANGE: "focusChange",
    INITIATIVE_STATUS: "initiativeStatus",
    LESSON: "lesson",
    SPRINT_PLANNED: "sprintPlanned",
    STAGE_COMPLETED: "stageCompleted",
    STAGE_REOPENED: "stageReopened",
    STAGE_STARTED: "stageStarted",
    STATUS_UPDATE: "statusUpdate",
    STORY_ADDED: "storyAdded",
    SUBTASK_COMPLETED: "subtaskCompleted",
    TEST_RUN_RECORDED: "testRunRecorded",
  },
  ACTOR_KIND: { HUMAN: "human" },
  DEFECT_SEVERITIES: ["Critical", "High", "Medium", "Low"],
  DEFECT_STATUS: { OPEN: "Open", CLOSED: "Closed" },
  FRICEW_TYPES: [
    "Interface",
    "Conversion",
    "Enhancement",
    "Form",
    "Report",
    "Workflow",
  ],
  INITIATIVE_STATUS: { ACTIVE: "Active", COMPLETE: "Complete" },
  MILESTONE_STATUS: {
    BACKLOG: "backlog",
    IN_PROGRESS: "inProgress",
    DONE: "done",
  },
  STEP_KIND: {
    REQUIRED: "Required",
    CONDITIONAL: "Conditional",
    RECOMMENDED: "Recommended",
  },
  SUBTASK_STATUS: { NOT_STARTED: "notStarted", COMPLETE: "complete" },
  TASK_STATUS: {
    NOT_STARTED: "notStarted",
    IN_PROGRESS: "inProgress",
    COMPLETE: "complete",
  },
} as const;

/**
 * The predicates a Conditional library step may name, keyed by the name the
 * seed carries. A step naming anything else holds no predicate and is not
 * materialised, rather than guessed at.
 */
export const CHAIN_PREDICATES = {
  SHIPS_UI: "shipsUi",
} as const;

/** The TestRun columns the count rule judges; a patch touching none skips it. */
export const TEST_RUN_COUNT_FIELDS = [
  "total",
  "passed",
  "failed",
  "pending",
] as const;

/**
 * ProjectView's scalar virtuals that the section, header and health services
 * fill only when they have something to report; the ones the presentation
 * mapper always sets are not listed. A new conditionally-filled virtual joins
 * this list in the same commit, or it vanishes from the payload. Each starts
 * null, so "nothing to report" differs from "not part of the shape".
 */
export const DERIVED_SCALARS = [
  "health",
  "nextActionStory",
  "nextActionStepCode",
  "nextActionLabel",
  "nextActionDescription",
  "nextActionKind",
  "nextActionKindCriticality",
  "nextActionDriver",
  "nextActionRequiresHuman",
  "nextActionStatus",
  "nextActionStatusText",
  "nextActionStatusCriticality",
  "nextActionTier",
  "gateTotal",
  "gatePassed",
  "gateFailed",
  "gateLinesPct",
  "gateBranchesPct",
  "gateExecutedAt",
  "gateInitiativeName",
  "healthSummary",
  "currentInitiativeID",
  "currentInitiativeName",
  "currentInitiativeStatus",
  "currentInitiativeStatusCriticality",
  "currentFocusChangedAt",
] as const;

/**
 * How a story and a stage inside it are written as one reference. The verbs
 * address with these and the schema's `story` columns concatenate the same
 * story separator, so this is the one definition.
 */
export const REFERENCE = {
  STORY_SEPARATOR: "/",
  STAGE_SEPARATOR: "#",
} as const;

/** Runtime message keys the handler layer rejects with. */
export const HANDLER_KEYS = {
  INITIATIVE_COMPLETION_FIELDS: "tracker.initiative.completionFieldsRequired",
  INITIATIVE_DUPLICATE: "verb.initiative.duplicate",
  DEFECT_SCOPE: "tracker.defect.scopeRequired",
  STORY_DUPLICATE: "verb.story.duplicate",
  TEST_RUN_COUNTS_EXCEED_TOTAL: "verb.testrun.countsExceedTotal",
  TEST_RUN_SCOPE: "tracker.testrun.scopeRequired",
  VALUE_NOT_IN_CODE_LIST: "verb.value.notInCodeList",
} as const;
