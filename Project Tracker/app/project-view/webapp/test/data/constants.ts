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
  INCOMPLETE_STORIES_STRIP_ID:
    "idCurrentInitiativeIncompleteStoriesMessageStrip",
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

/** The sprints a planning page holds, by key: one Complete, an earlier one still Active, and the current one. */
export const PLANNING_ID = {
  COMPLETE: "5e0d0006-0000-4000-8000-000000000001",
  PRIOR_ACTIVE: "5e0d0006-0000-4000-8000-000000000002",
  CURRENT: "5e0d0006-0000-4000-8000-000000000003",
} as const;

/**
 * The page a sprint is planned from, as the dialog reads it: its current sprint
 * and every sprint in the workspace with the stories each holds. The Complete
 * sprint's story still counts, because a story ID is taken workspace-wide.
 */
export const PLANNING_PAGE = {
  currentInitiativeID: PLANNING_ID.CURRENT,
  currentInitiativeName: "W1-S3",
  initiatives: [
    {
      ID: PLANNING_ID.COMPLETE,
      name: "W1-S1",
      status_code: "Complete",
      milestones: [{ storyId: "ENH-001" }],
    },
    {
      ID: PLANNING_ID.PRIOR_ACTIVE,
      name: "W1-S2",
      status_code: "Active",
      milestones: [{ storyId: "RPT-001" }],
    },
    {
      ID: PLANNING_ID.CURRENT,
      name: "W1-S3",
      status_code: "Active",
      milestones: [{ storyId: "CNV-001" }],
    },
  ],
} as const;

/** Sprint names the dialog pre-fills from, and what it must pre-fill. */
export const PLANNING_NAME = {
  NEXT: "W1-S4",
  NEXT_BRANCH: "sprint/W1-S4",
  NINTH: "W1-S9",
  TENTH: "W1-S10",
  TENTH_BRANCH: "sprint/W1-S10",
} as const;

/** The six FRICEW type codes a story row can take. */
export const FRICEW_TYPE = {
  FORM: "Form",
  REPORT: "Report",
  INTERFACE: "Interface",
  CONVERSION: "Conversion",
  ENHANCEMENT: "Enhancement",
  WORKFLOW: "Workflow",
} as const;

/** Story IDs a row can be typed with: taken in each kind of sprint, and free. */
export const STORY_ID = {
  TAKEN_IN_CURRENT: "CNV-001",
  TAKEN_IN_COMPLETE: "ENH-001",
  FREE_FORM: "FRM-003",
  FREE_ENHANCEMENT: "ENH-010",
} as const;

/** A story row's description, where its value does not matter. */
export const STORY_TEXT = {
  DESCRIPTION: "Plan a sprint from the project view",
} as const;

/** Three valid story rows in the order they were typed, and their IDs in typed and moved orders. */
export const SPRINT_STORIES = {
  ROWS: [
    {
      storyId: "ENH-004",
      fricewType: "Enhancement",
      description: "Recurring split suggestions",
      shipsUi: false,
    },
    {
      storyId: "RPT-005",
      fricewType: "Report",
      description: "Monthly cash-flow report",
      shipsUi: true,
    },
    {
      storyId: "INT-008",
      fricewType: "Interface",
      description: "Second bank feed",
      shipsUi: false,
    },
  ],
  TYPED_ORDER: ["ENH-004", "RPT-005", "INT-008"],
  LAST_MOVED_FIRST: ["INT-008", "ENH-004", "RPT-005"],
  FIRST_MOVED_LAST: ["RPT-005", "INT-008", "ENH-004"],
} as const;

/** The sprint a Plan Sprint save submits, beside its story rows. */
export const SPRINT_PLAN = {
  NAME: "W1-S4",
  GOAL: "Close the planning form",
  BRANCH: "sprint/W1-S4",
} as const;

/** The one story an Add Story save submits. */
export const ADDED_STORY = {
  storyId: "ENH-010",
  fricewType: "Enhancement",
  description: "Budget rollover",
  shipsUi: false,
} as const;

/**
 * The bound actions the planning dialog must reach: Plan Sprint on the page's
 * own workspace, Add Story on the sprint picked as target, which here is not
 * the current one.
 */
export const PLANNING_ACTION_PATH = {
  PLAN_SPRINT: `/Workspaces(ID=${HEADER_ROW.WORKSPACE_ID})/TrackerService.planSprint(...)`,
  ADD_STORY: `/Initiatives(ID=${PLANNING_ID.PRIOR_ACTIVE})/TrackerService.addStory(...)`,
} as const;

/** The refusals a stubbed server raises on a planning write. */
export const PLANNING_FAILURE = {
  STORY_DUPLICATE: "Story CNV-001 already exists in this workspace",
  NOT_ACTIVE: "W1-S1 is Complete; add the story to W1-S2 or W1-S3",
} as const;

/**
 * The messages a landed sprint save leaves in the message model: the open-work
 * warning it raised, and an error some other write left behind.
 */
export const PLANNING_MESSAGE = {
  OPEN_WORK: "W1-S3 still holds open work: W1-S3/CNV-001",
  UNRELATED_ERROR: "Focus could not be saved",
} as const;

/** The open work an earlier Active sprint still holds when a sprint is planned. */
export const PRIOR_SPRINT = {
  OPEN_WORK: [{ storyRef: "W1-S3/CNV-001", initiativeName: "W1-S3" }],
} as const;

/**
 * The sprint the planning journey writes over the journey seed, and the
 * planning dialog's controls it drives. Its stories are SPRINT_STORIES' rows,
 * whose IDs the seed does not hold.
 */
export const JOURNEY_PLANNING = {
  SPRINT_NAME: "Sprint Two",
  BRANCH: "sprint/journey-two",
  DIALOG_ID: "idSprintPlanningDialog",
  PLAN_SPRINT_BUTTON_ID: "idPlanSprintButton",
  ADD_ROW_BUTTON_ID: "idAddRowButton",
  NAME_INPUT_ID: "idNameInput",
  BRANCH_INPUT_ID: "idBranchInput",
  SAVE_BUTTON_ID: "idSaveSprintPlanningButton",
  ROW_ITEM_ID: "idStoryRowColumnListItem",
  STORY_ID_INPUT_ID: "idStoryIdInput",
  TYPE_SELECT_ID: "idFricewTypesSelect",
  DESCRIPTION_INPUT_ID: "idDescriptionInput",
  SHIPS_UI_CHECK_BOX_ID: "idShipsUiCheckBox",
  MODEL: "planning",
  MILESTONES_PATH: "/Milestones",
} as const;

/** The texts a missing-field check resolves, and a fresh row as the dialog opens it. */
export const MISSING_FIELDS = {
  TEXTS: {
    sprintName: "Sprint Name",
    sprintBranch: "Branch",
    storyId: "Story ID",
    storyType: "Type",
    storyDescription: "Description",
    storyShipsUi: "Ships UI",
  } as Readonly<Record<string, string>>,
  ROW_PATTERN: "Row {0}: {1}",
  SPRINT_PATTERN: "Sprint: {0}",
  UNANSWERED_ROW: {
    storyId: "ENH-031",
    fricewType: "",
    description: "Row with gaps",
    shipsUi: null,
  },
  EXPECTED_UNANSWERED: "Row 2: Type, Ships UI",
  EXPECTED_BLANK_SPRINT: "Sprint: Sprint Name, Branch",
} as const;
