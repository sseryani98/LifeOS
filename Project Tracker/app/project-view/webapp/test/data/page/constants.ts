// What the contract journey expects the macros-only page to render over the
// journey seed in data/journey/, and the ids it reaches the page by. FE
// generates every dialog id from the action's qualified name.

/** How the journey reaches the page, and the page-level controls it reads. */
export const PAGE = {
  COMPONENT: "com.lifeos.projecttracker.projectview",
  VIEW_NAME: "com.lifeos.projecttracker.projectview.view.ProjectView",
  WORKSPACE_NAME: "Journey Board",
  TITLE_ID: "idNameTitle",
  LAYOUT_ID: "idProjectViewObjectPageLayout",
  READ_FAILED_STRIP_ID: "idCouldNotReadTheProjectViewMessageStrip",
  PRIOR_SPRINT_STRIP_ID: "idPriorSprintOpenWorkTextMessageStrip",
  SPRINT_NAME_ID: "idCurrentInitiativeNameText",
  NEXT_ACTION_HEADER_ID: "idNextActionLabelHeader",
  NEXT_ACTION_TIER: "Resume started work",
  STORY_HASH_PREFIX: "?story=",
  // FE loads the page's libraries on the first start, which outlasts a step's wait.
  START_TIMEOUT_SECONDS: 120,
} as const;

/**
 * Each table's macro id, its LineItem's column headers in order, and the rows
 * the seed gives it. The chain tables are the resumed story's.
 */
export const TABLES = {
  QUEUE: {
    id: "idTaskQueueTable",
    columns: ["Story", "Stage", "Kind", "Status", "Driver", "Blocked By"],
    rows: 2,
  },
  COMPLETIONS: {
    id: "idRecentCompletionsTable",
    columns: ["Story", "Stage", "Completed", "Completed By"],
    rows: 2,
  },
  STORIES: {
    id: "idStoriesTable",
    columns: ["Story", "Description", "Type", "Sprint", "Status"],
    rows: 3,
  },
  TASKS: {
    id: "idTasksTable",
    columns: [
      "Position",
      "Step",
      "Description",
      "Kind",
      "Status",
      "Started",
      "Completed",
      "Driver",
    ],
    rows: 2,
  },
  SUBTASKS: {
    id: "idSubtasksTable",
    columns: ["Position", "Step", "Description", "Status"],
    rows: 3,
  },
  DEFECTS: {
    id: "idDefectsTable",
    columns: [
      "Number",
      "Severity",
      "Status",
      "Scope",
      "Title",
      "Resolution",
      "Description",
    ],
    rows: 2,
  },
  DECISIONS: {
    id: "idDecisionsTable",
    columns: ["Decision", "Rationale", "Target", "Decided"],
    rows: 1,
  },
  ACTIVITIES: {
    id: "idActivitiesTable",
    columns: ["Occurred", "Kind", "Actor", "Actor Kind", "Target", "Payload"],
    rows: 2,
  },
} as const;

/** The tables beside the chain, which an unbound chain container would blank. */
export const SIBLING_TABLES = {
  ALL: [
    TABLES.QUEUE,
    TABLES.COMPLETIONS,
    TABLES.STORIES,
    TABLES.DEFECTS,
    TABLES.DECISIONS,
    TABLES.ACTIVITIES,
  ],
} as const;

/**
 * Every status cell a table renders, as "text|state|icon or none", sorted: the
 * criticality the projection declares and whether FE drew an icon for it.
 */
export const STATUS_CELLS = {
  QUEUE: [
    "In Progress|Information|icon",
    "Not Started|None|none",
    "Recommended|Information|icon",
    "Required|None|none",
  ],
  STORIES: [
    "Done|Success|icon",
    "Done|Success|icon",
    "In Progress|Information|icon",
  ],
  TASKS: [
    "In Progress|Information|icon",
    "Not Started|None|none",
    "Recommended|Information|icon",
    "Required|None|none",
  ],
  SUBTASKS: [
    "Complete|Success|icon",
    "Complete|Success|icon",
    "Not Started|None|none",
  ],
  DEFECTS: [
    "Closed|None|none",
    "Critical|Error|icon",
    "Low|Warning|icon",
    "Open|Information|icon",
  ],
  ACTIVITIES: ["Agent|None|none", "Human|Information|icon"],
} as const;

/** The header's and next action's statuses, by the macro that renders each. */
export const HEADER_STATUS = {
  HEALTH: { id: "idHealthField", cell: "Healthy|Success|icon" },
  SPRINT: { id: "idCurrentInitiativeStatusField", cell: "Active|Information|icon" },
  NEXT_ACTION: {
    id: "idNextActionForm",
    cells: ["In Progress|Information|icon", "Required|None|none"],
  },
} as const;

/**
 * The gate over the seed's one run, which hangs off the sprint and no stage, so
 * it moves no health band. Mid-day UTC keeps its date the same in any host zone.
 */
export const GATE = {
  CONTAINER_ID: "idGateVBox",
  KPI_TAG_ID: "idFailedKPITag",
  FORM_ID: "idGateForm",
  EMPTY_STATE_ID: "idNoTestRunRecordedYetText",
  UNIT: "Failed",
  FAILED: "3",
  STATUS: "Error",
  LABELS: [
    "Gate Passed",
    "Gate Total",
    "Gate Lines %",
    "Gate Branches %",
    "Gate Sprint",
    "Gate Executed",
  ],
  VALUES: ["37", "40", "91.50", "82.25", "W1-S1"],
  EXECUTED_DATE: "Nov 5, 2026",
} as const;

/**
 * The chain as the seed records it. The resumed story is the next action, so
 * the chain opens on it; the chainless one has no stage at all.
 */
export const CHAIN = {
  HEADER_FORM_ID: "idChainHeaderForm",
  NEVER_RECORDED_STRIP_ID:
    "idChainNeverRecordedNoStageWasSkippedAndNoneIsPendingMessageStrip",
  BUILD_TASK_CONTAINER_ID: "idChainBuildTaskVBox",
  CHAIN_FAILED_STRIP_ID: "idTheChainCouldNotBeReadMessageStrip",
  /** The header's labels in order; a derived status would add one. */
  HEADER_LABELS: ["Story", "Type", "Description", "Ships UI", "Stages"],
  TASKS_PATH_PREFIX: "/Milestones(",
  SUBTASKS_PATH_PREFIX: "/Tasks(",
  RESUMED: ["journey-board/STORY-2", "Report", "A story resumed mid-chain", "Yes", "2"],
  CLOSED: ["journey-board/STORY-1", "Report", "A story whose every stage is closed", "Yes", "2"],
  CHAINLESS: [
    "journey-board/STORY-3",
    "Conversion",
    "A story whose chain was never recorded",
    "No",
    "0",
  ],
  RESUMED_STORY: "journey-board/STORY-2",
  CLOSED_STORY: "journey-board/STORY-1",
  CHAINLESS_STORY: "journey-board/STORY-3",
} as const;

/** The dialogs FE generates for each bound action, and their parameter fields. */
export const ACTION_DIALOG = {
  SAVE_FOCUS: "TrackerService.saveFocus",
  ADD_NARRATIVE_ENTRY: "TrackerService.addNarrativeEntry",
  PLAN_SPRINT: "TrackerService.planSprint",
  ADD_STORY: "TrackerService.addStory",
  COMPLETE: "TrackerService.complete",
  EDIT_FOCUS_BUTTON_ID: "idEditFocusButton",
  ADD_NARRATIVE_ENTRY_BUTTON_ID: "idAddNarrativeEntryButton",
  PLAN_SPRINT_BUTTON_ID: "idPlanSprintButton",
  ADD_STORY_BUTTON_ID: "idAddStoryButton",
  COMPLETE_BUTTON_ID: "idCompleteSprintButton",
  /** FE's own message for an empty mandatory parameter. */
  MANDATORY_MESSAGE: "Enter a value for",
} as const;

/** The narrative dialog's kind list: the three narrative kinds, by name. */
export const NARRATIVE = {
  KINDS: ["Checkpoint", "Lesson", "Status Update"],
  KIND_FIELD: "kind",
  TEXT_FIELD: "text",
  KIND_PICKED: "statusUpdate",
  KIND_PICKED_NAME: "Status Update",
  TEXT: "The page wrote this status update",
} as const;

/** The Current Focus the journey saves over the seed's empty one. */
export const FOCUS = {
  FIELD: "currentFocus",
  DISPLAY_ID: "idCurrentFocusField",
  CHANGED_AT_ID: "idCurrentFocusChangedAtField",
  EMPTY_STATE_ID: "idNoFocusSetYetText",
  SAVED_TEXT: "Close the header story from the page",
  ACTIVITY_KIND: "Focus Change",
} as const;

/**
 * Plan Sprint over the seed's W1-S1: the defaults it proposes, the mandatory
 * story fields, and the sprint the journey plans with its first story.
 */
export const PLANNING = {
  DEFAULT_NAME: "W1-S2",
  DEFAULT_BRANCH: "sprint/W1-S2",
  NAME_FIELD: "name",
  BRANCH_FIELD: "branch",
  OPTIONAL_FIELDS: ["name", "goal", "branch"],
  STORY_FIELDS: ["storyId", "fricewType", "description", "shipsUi"],
  TYPE_FIELD: "fricewType",
  TYPES: ["Conversion", "Enhancement", "Form", "Interface", "Report", "Workflow"],
  FIRST_STORY: {
    storyId: "ENH-004",
    fricewType: "Enhancement",
    description: "Recurring split suggestions",
    shipsUi: "No",
  },
  FIRST_STORY_REF: "journey-board/ENH-004",
  /** The chain header over the planned story; its stage count is the library's. */
  FIRST_STORY_CHAIN: [
    "journey-board/ENH-004",
    "Enhancement",
    "Recurring split suggestions",
    "No",
    null,
  ],
  ADDED_STORY: {
    storyId: "RPT-005",
    fricewType: "Report",
    description: "Monthly cash-flow report",
    shipsUi: "Yes",
  },
  ADDED_STORY_REF: "journey-board/RPT-005",
  ADDED_STORY_CHAIN: [
    "journey-board/RPT-005",
    "Report",
    "Monthly cash-flow report",
    "Yes",
    null,
  ],
  SHIPS_UI_FIELD: "shipsUi",
  /**
   * The queue's open stages once each story lands: the seed's two, then the
   * library's Enhancement chain (eight) and Report chain (nine, with UX Test).
   * The queue grows past its first page, so a count, not a row, proves the re-read.
   */
  QUEUE_AFTER_PLAN: 10,
  QUEUE_AFTER_ADD: 19,
  STORIES_AFTER_PLAN: 4,
  STORIES_AFTER_ADD: 5,
  PRIOR_SPRINT: "W1-S1",
  PLANNED_SPRINT: "W1-S2",
} as const;

/** Completing the planned sprint hands the header back to the seed's one. */
export const COMPLETION = {
  MERGE_COMMIT: "0a1b2c3",
  TAG: "v1.2",
  FIELDS: ["mergeCommit", "tag"],
} as const;
