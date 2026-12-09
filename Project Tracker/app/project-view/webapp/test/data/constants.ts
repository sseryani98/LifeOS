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
 * One story closed, one resumed (its running build is the next action), one
 * never recorded.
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

export const DEFECT_CODE = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
  OPEN: "Open",
  CLOSED: "Closed",
} as const;

/** Either side of the three-digit pad, with the planner log's names. */
export const DEFECT_NUMBER = {
  FIRST: 1,
  TWO_DIGIT: 21,
  THREE_DIGIT: 427,
  FOUR_DIGIT: 1024,
  DISPLAY: ["D-001", "D-021", "D-427", "D-1024"],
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

/**
 * Out of position order on purpose, and the earlier sprint holds the highest
 * story position, so neither the last row nor the top one passes as newest.
 */
export const CHAIN_SOURCE = {
  slug: "financial-planner",
  nextActionStory: "financial-planner/CNV-001",
  initiatives: [
    {
      position: 3,
      milestones: [
        { storyId: "CNV-001", position: 2 },
        { storyId: "FRM-004", position: 4 },
        { storyId: "ENH-012", position: 1 },
      ],
    },
    { position: 1, milestones: [{ storyId: "ENH-001", position: 1 }] },
    { position: 2, milestones: [{ storyId: "RPT-001", position: 9 }] },
  ],
} as const;

/** A sprint planned after the newest story's, holding no story yet. */
export const CHAIN_SPRINT = {
  NEWEST_EMPTY: { position: 4, milestones: [] },
} as const;

export const CHAIN_STORY = {
  NEXT_ACTION: "financial-planner/CNV-001",
  NEWEST: "financial-planner/FRM-004",
  CHAINLESS: "financial-planner/ENH-001",
  UNKNOWN: "financial-planner/ENH-099",
  OTHER_WORKSPACE: "project-tracker/CNV-001",
  NEXT_ACTION_ID: "CNV-001",
  CHAINLESS_ID: "ENH-001",
  /** Oldest sprint first, story order within each. */
  ORDER: [
    "financial-planner/ENH-001",
    "financial-planner/RPT-001",
    "financial-planner/ENH-012",
    "financial-planner/CNV-001",
    "financial-planner/FRM-004",
  ],
} as const;

/** Story ID and sprint name differ: a sprint-keyed link opens nothing. */
export const CHAIN_DEFECT = {
  ROWS: [
    {
      severity_code: "High",
      status_code: "Open",
      milestone: { storyId: "ENH-001" },
      initiative: { name: "W1-S1" },
    },
  ],
  ROW_PATH: "/page/defects/0",
  SECTION_ID: "projectView--idChainObjectPageSection",
} as const;

/** Where each chain and register rule sits in the page read's $expand. */
export const PAGE_READ_EXPAND = {
  MILESTONES: ["initiatives", "milestones"],
  TASKS: ["initiatives", "milestones", "tasks"],
  TASK_STEP: ["initiatives", "milestones", "tasks", "step"],
  SUBTASKS: ["initiatives", "milestones", "tasks", "subtasks"],
  SUBTASK_STEP: ["initiatives", "milestones", "tasks", "subtasks", "step"],
  ACTIVITY_ACTOR: ["activities", "actor"],
  DEFECT_MILESTONE: ["defects", "milestone"],
  DEFECT_INITIATIVE: ["defects", "initiative"],
  DECISION_MILESTONE: ["decisions", "milestone"],
  POSITION_ORDER: "position",
  DERIVED_STATUS: "status",
  DRIVER: "driver",
  REQUIRES_HUMAN: "requiresHuman",
  ACTOR_KIND: "kind_code",
  STORY_ID: "storyId",
  SPRINT_NAME: "name",
  STEP_NAME: "name",
} as const;

/**
 * The resumed story is the next action, so the chain opens on it. Only its
 * build stage has steps, seeded out of position order.
 */
export const JOURNEY_CHAIN = {
  SELECT_ID: "idStoriesChainSelect",
  HEADER_PANEL_ID: "idChainHeaderPanel",
  TYPE_ID: "idFricewTypeCodeChainObjectAttribute",
  DESCRIPTION_ID: "idDescriptionChainObjectAttribute",
  SHIPS_UI_ID: "idChainShipsUiObjectAttribute",
  TASK_COUNT_ID: "idChainTaskCountObjectAttribute",
  NEVER_RECORDED_ID: "idChainNeverRecordedVBox",
  TABLE_ID: "idTasksChainTable",
  READ_FAILED_STRIP_ID: "idTheChainCouldNotBeReadMessageStrip",
  MODEL: "chain",
  BUILD_DRIVER: "/build",
  STORIES: [
    "journey-board/STORY-1",
    "journey-board/STORY-2",
    "journey-board/STORY-3",
  ],
  /** Read for every story, rendered or not. */
  STAGES_PER_STORY: ["STORY-1:2", "STORY-2:2", "STORY-3:0"],
  /** The header's attributes in order; a derived status would add one. */
  HEADER_TITLES: ["Type", "Description", "Ships UI", "Materialised stages"],
  RESUMED: {
    storyRef: "journey-board/STORY-2",
    type: "Report",
    description: "A story resumed mid-chain",
    shipsUi: "Yes",
    taskCount: "2",
  },
  CHAINLESS: {
    storyRef: "journey-board/STORY-3",
    type: "Conversion",
    description: "A story whose chain was never recorded",
    shipsUi: "No",
    taskCount: "0",
  },
  RESUMED_TASK_ROWS: [
    {
      position: "10",
      stage: "Sprint Build",
      described: true,
      kind: "Required",
      status: "In Progress",
      driver: "/build",
    },
    {
      position: "70",
      stage: "Documentation",
      described: true,
      kind: "Recommended",
      status: "Not Started",
      driver: "/refresh-docs",
    },
  ],
  /** Only the build stage has steps. */
  RESUMED_SUBTASK_ROWS: [
    [
      { position: "10", step: "Brief", described: true, status: "Complete", showsDriver: false },
      { position: "20", step: "Red", described: true, status: "Complete", showsDriver: false },
      { position: "30", step: "Implement", described: true, status: "Not Started", showsDriver: false },
    ],
    [],
  ],
} as const;

export const ACTOR_KIND = {
  HUMAN: "human",
  AGENT: "agent",
  SYSTEM: "system",
} as const;

/** The migration's two day-one rows, then one sprintPlanned row per writer. */
export const TIMELINE_ROWS = {
  DAY_ONE: [
    { kind: "migration", actor: "migration", actorKind: "system" },
    { kind: "checkpoint", actor: "migration", actorKind: "system" },
  ],
  SPRINT_PLANNED: [
    { kind: "sprintPlanned", actor: "implementer", actorKind: "agent" },
    { kind: "sprintPlanned", actor: "sandro", actorKind: "human" },
  ],
} as const;

export const DEFECT_SCOPE = {
  SLUG: "financial-planner",
  STORY_ID: "CNV-001",
  STORY_REF: "financial-planner/CNV-001",
  INITIATIVE_NAME: "W1-S2",
} as const;

/** The bare hash's query names no story. */
export const CHAIN_ROUTE = {
  STORY_REF: "financial-planner/CNV-002",
  HASH: "?story=financial-planner/CNV-002",
  BARE_HASH: "",
  CHAINLESS_HASH: "?story=financial-planner/ENH-001",
  NEWEST_HASH: "?story=financial-planner/FRM-004",
  HISTORY_DIRECTION: "Unknown",
  ROUTE_INFO: {
    "?story=financial-planner/CNV-002": {
      name: "ProjectView",
      arguments: { "?query": { story: "financial-planner/CNV-002" } },
    },
    "?story=financial-planner/ENH-001": {
      name: "ProjectView",
      arguments: { "?query": { story: "financial-planner/ENH-001" } },
    },
    "": { name: "ProjectView", arguments: {} },
  } as Record<string, { name: string; arguments: Record<string, unknown> }>,
} as const;

export const DECISION_RATIONALE = {
  RECORDED:
    "Same-card statements arrive as one batch, so one upload covers them",
} as const;
