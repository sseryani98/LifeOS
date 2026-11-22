// Named inputs for the Project View tests: the paths the service binds, the
// rows a stubbed store hands back, and what the contract journey expects the
// page to render over the journey seed in data/journey/.

/** The OData V4 entry point ProjectViewService must bind. */
export const SERVICE_PATH = {
  PROJECT_VIEW: "/ProjectView",
} as const;

/** The window of rows readWorkspace must request: the first row only. */
export const READ_WINDOW = {
  START: 0,
  LENGTH: 1,
} as const;

/** Binding paths of the workspace rows a stubbed store returns. */
export const WORKSPACE_ROW_PATH = {
  FIRST: "/ProjectView(ID=5e0d0003-0000-4000-8000-000000000001)",
  SECOND: "/ProjectView(ID=5e0d0003-0000-4000-8000-000000000002)",
} as const;

/** The failure a stubbed store raises on a read. */
export const READ_FAILURE = {
  MESSAGE: "Service unavailable",
} as const;

/** The page-level UI state the controller owns, under its named model. */
export const PAGE_STATE = {
  MODEL: "ui",
  BUSY: "/busy",
  READ_FAILED: "/readFailed",
} as const;

/** How the contract journey reaches the page and the controls it names. */
export const JOURNEY_PAGE = {
  COMPONENT: "com.lifeos.projecttracker.projectview",
  VIEW_NAME: "com.lifeos.projecttracker.projectview.view.ProjectView",
  TITLE_ID: "idNameTitle",
  NEXT_ACTION_CARD_ID: "idNextActionCard",
  NEXT_ACTION_HEADER_ID: "idNextActionLabelHeader",
  NEXT_ACTION_STATUS_ID: "idNextActionStatusObjectStatus",
  NEXT_ACTION_KIND_ID: "idNextActionKindObjectStatus",
  NEXT_ACTION_STAGE_ID: "idNextActionStepCodeObjectAttribute",
  NEXT_ACTION_DRIVER_ID: "idNextActionDriverObjectAttribute",
  EMPTY_STATE_ID: "idNothingLeftToDoText",
  READ_FAILED_STRIP_ID: "idCouldNotReadTheProjectViewMessageStrip",
  QUEUE_TABLE_ID: "idTaskQueueTable",
  COMPLETIONS_TABLE_ID: "idRecentCompletionsTable",
  QUEUE_TABLE_HEADER: "Open Task Queue",
  COMPLETIONS_TABLE_HEADER: "Recently Completed",
  FOCUS_TEXT_AREA_ID: "idCurrentFocusTextArea",
  FOCUS_CHANGED_AT_ID: "idCurrentFocusChangedAtObjectAttribute",
  FOCUS_EMPTY_STATE_ID: "idNoFocusSetYetText",
  SAVE_FOCUS_BUTTON_ID: "idSaveFocusButton",
  ADD_NARRATIVE_ENTRY_BUTTON_ID: "idAddNarrativeEntryButton",
  NARRATIVE_DIALOG_ID: "idAddNarrativeEntryDialog",
  NARRATIVE_KIND_SELECT_ID: "idKindSelect",
  NARRATIVE_TEXT_AREA_ID: "idTextTextArea",
  SAVE_NARRATIVE_ENTRY_BUTTON_ID: "idSaveNarrativeEntryButton",
  COMPLETE_SPRINT_BUTTON_ID: "idCompleteSprintButton",
  COMPLETION_DIALOG_ID: "idCompleteSprintDialog",
  INCOMPLETE_STORIES_STRIP_ID: "idCurrentInitiativeIncompleteStoriesMessageStrip",
  CANCEL_COMPLETION_BUTTON_ID: "idCancelCompletionButton",
  SPRINT_NAME_ID: "idCurrentInitiativeNameText",
  SPRINT_STATUS_ID: "idCurrentInitiativeStatusObjectStatus",
  ACTIVITIES_PATH: "/Activities",
} as const;

/**
 * Current Focus on the journey seed, which loads it null as the migration does,
 * and the text the journey saves over it. The save runs last: it writes the
 * run's one shared store.
 */
export const JOURNEY_FOCUS = {
  EMPTY_TEXT: "",
  EMPTY_STATE_LABEL: "No focus set yet",
  SAVED_TEXT: "Close the header story from the page",
  // The change date is a DateTime, stored to the second.
  DATE_PRECISION_MS: 1000,
} as const;

/**
 * What the journey seed puts on the page: one workspace, one story closed and
 * one resumed, whose running build is the next action.
 */
export const JOURNEY_SEED = {
  WORKSPACE_NAME: "Journey Board",
  QUEUE_ROWS: 2,
  COMPLETED_ROWS: 2,
  /** Every status, kind and blocker cell of the queue, sorted, blanks dropped. */
  QUEUE_CELL_TEXTS: [
    "In Progress",
    "Not Started",
    "Recommended",
    "Required",
    "sprint-build",
  ],
  /** Every icon of the queue's status and kind cells, sorted, blanks dropped. */
  QUEUE_CELL_ICONS: [
    "sap-icon://hint",
    "sap-icon://pending",
    "sap-icon://process",
  ],
} as const;

/** The labels the formatters must put on the next-action card for the resumed build. */
export const NEXT_ACTION_LABELS = {
  STATUS: "In Progress",
  KIND: "Required",
  TIER: "Resume started work",
} as const;

/** The card's stage and driver lines, titled as the queue's columns are. */
export const NEXT_ACTION_ATTRIBUTES = {
  STAGE_TITLE: "Stage",
  STAGE_TEXT: "Sprint Build (sprint-build)",
  DRIVER_TITLE: "Driver",
} as const;

/** The open task queue's columns: its LineItem fields, then the view's custom columns. */
export const QUEUE_COLUMNS = [
  "Story",
  "Stage",
  "Driver",
  "Status",
  "Kind",
  "Blocked By",
] as const;

/** The recently completed table's columns, all from its LineItem. */
export const COMPLETIONS_COLUMNS = [
  "Story",
  "Stage",
  "Completed",
  "Completed By",
] as const;

/** The store's codes the formatters map, plus one no code list holds. */
export const DISPLAY_CODE = {
  KIND_REQUIRED: "Required",
  KIND_CONDITIONAL: "Conditional",
  KIND_RECOMMENDED: "Recommended",
  STATUS_NOT_STARTED: "notStarted",
  STATUS_IN_PROGRESS: "inProgress",
  STATUS_COMPLETE: "complete",
  UNKNOWN: "retired",
  TIER_RESUMING: 1,
  TIER_FRESH: 2,
} as const;

/** A stage as the next-action card receives it: its name and its code. */
export const STAGE = {
  NAME: "Sprint Build",
  CODE: "sprint-build",
} as const;

/** The header row a write is made from: its workspace and its current sprint. */
export const HEADER_ROW = {
  WORKSPACE_ID: "5e0d0005-0000-4000-8000-000000000001",
  CURRENT_INITIATIVE_ID: "5e0d0005-0000-4000-8000-000000000002",
} as const;

/**
 * The bound actions the header's writes must reach: two on the page's own
 * workspace, one on its current sprint. Never on the project view itself,
 * which has no write path.
 */
export const ACTION_PATH = {
  SAVE_FOCUS: `/Workspaces(ID=${HEADER_ROW.WORKSPACE_ID})/TrackerService.saveFocus(...)`,
  ADD_NARRATIVE_ENTRY: `/Workspaces(ID=${HEADER_ROW.WORKSPACE_ID})/TrackerService.addNarrativeEntry(...)`,
  COMPLETE: `/Initiatives(ID=${HEADER_ROW.CURRENT_INITIATIVE_ID})/TrackerService.complete(...)`,
} as const;

/** What the header's forms submit. */
export const HEADER_INPUT = {
  FOCUS_TEXT: "Close the header story",
  FOCUS_CLEARED: "",
  NARRATIVE_KIND: "checkpoint",
  NARRATIVE_TEXT: "Header journey green on the journey seed",
  MERGE_COMMIT: "a74e40e",
  TAG: "v1.3",
} as const;

/** The qualified stories a sprint still holds open work on, as the completion warning names them. */
export const COMPLETION_RESULT = {
  OPEN_STORIES: ["financial-planner/CNV-001", "project-tracker/SPEC-06"],
} as const;

/** The refusals a stubbed server raises on a header write. */
export const WRITE_FAILURE = {
  TEXT_REQUIRED: "A narrative entry needs text",
  MERGE_COMMIT_REQUIRED: "A merge commit is required to complete a sprint",
} as const;

/** The header's codes the formatters map: health bands and sprint statuses. */
export const HEADER_CODE = {
  HEALTHY: "Healthy",
  NEEDS_ATTENTION: "NeedsAttention",
  STRUGGLING: "Struggling",
  ACTIVE: "Active",
  COMPLETE: "Complete",
} as const;

/** The gate tile's inputs: the run's sprint, when it ran, and its failure counts. */
export const GATE_RUN = {
  INITIATIVE_NAME: "W1-S2",
  // Mid-day UTC, so the run's date is the same calendar day in any host time zone.
  EXECUTED_AT: "2026-07-10T12:00:00Z",
  NONE_FAILED: 0,
  SOME_FAILED: 3,
} as const;

/** The focus text the page holds in place when Save Focus is pressed. */
export const HEADER_WRITE = {
  FOCUS_TEXT: "Close the header story",
  MERGE_COMMIT: "abc1234",
  TAG: "v1.3",
  NARRATIVE_KIND: "lesson",
  NARRATIVE_TEXT: "Warn, never reject",
  REFUSAL: "frm.initiative.alreadyComplete",
} as const;

/** The i18n keys the handlers surface, echoed by the fake bundle. */
export const HEADER_MESSAGE = {
  SAVED: "headerWriteSaved",
  REFUSED: "headerWriteRefused",
} as const;

/**
 * A reason walk three deep, as the header receives it: the workspace, the
 * child that set its band, and the row that set the child's.
 */
export const HEALTH_REASONS = {
  WALK: [
    { depth: 0, target: "Workspace", detail: "d0" },
    { depth: 1, target: "Initiative", detail: "d1" },
    { depth: 2, target: "Milestone", detail: "d2" },
  ],
} as const;

/** The completion dialog over the journey seed: the sprint it would close and the story still open in it. */
export const JOURNEY_COMPLETION = {
  SPRINT_NAME: "Sprint One",
  SPRINT_STATUS: "Active",
  INCOMPLETE_WARNING:
    "These stories still hold open work and will stay addressable after completion: journey-board/STORY-2",
} as const;

/** The narrative entry the journey writes: the kind's key in the picker, and its text. */
export const JOURNEY_NARRATIVE = {
  KIND: "checkpoint",
  TEXT: "Dialog journey wrote this checkpoint",
} as const;
