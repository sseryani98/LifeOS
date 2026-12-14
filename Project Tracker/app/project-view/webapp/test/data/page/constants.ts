// What the contract journey expects the macros-only page to render over the
// journey seed in data/journey/, and the ids it reaches the page by. FE
// generates its two dialogs' ids from the action's qualified name.

/** How the journey reaches the page, and the page-level controls it reads. */
export const PAGE = {
  COMPONENT: "com.lifeos.projecttracker.projectview",
  VIEW_NAME: "com.lifeos.projecttracker.projectview.view.ProjectView",
  WORKSPACE_NAME: "Journey Board",
  TITLE_ID: "idNameTitle",
  LAYOUT_ID: "idProjectViewObjectPageLayout",
  READ_FAILED_STRIP_ID: "idCouldNotReadTheProjectViewMessageStrip",
  SPRINT_NAME_ID: "idCurrentInitiativeNameText",
  NEXT_ACTION_HEADER_ID: "idNextActionLabelHeader",
  NEXT_ACTION_TIER: "Resume started work",
  STORY_HASH_PREFIX: "?story=",
  MILESTONES_PATH: "/Milestones",
  ACTIVITIES_PATH: "/Activities",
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

/** The dialogs FE still generates: the two page-row actions, and their parameters. */
export const ACTION_DIALOG = {
  SAVE_FOCUS: "TrackerService.saveFocus",
  ADD_NARRATIVE_ENTRY: "TrackerService.addNarrativeEntry",
  EDIT_FOCUS_BUTTON_ID: "idEditFocusButton",
  ADD_NARRATIVE_ENTRY_BUTTON_ID: "idAddNarrativeEntryButton",
  /** FE's own message for an empty mandatory parameter. */
  MANDATORY_MESSAGE: "Enter a value for",
  /** The writes that open the page's own dialogs, which FE must never generate one for. */
  RETIRED: [
    "TrackerService.planSprint",
    "TrackerService.addStory",
    "TrackerService.complete",
  ],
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

/** The page's own dialogs and the controls the journey drives them by. */
export const DIALOGS = {
  PLAN_SPRINT_BUTTON_ID: "idPlanSprintButton",
  ADD_STORY_BUTTON_ID: "idAddStoryButton",
  COMPLETE_BUTTON_ID: "idCompleteSprintButton",
  PLANNING_ID: "idSprintPlanningDialog",
  COMPLETION_ID: "idCompleteSprintDialog",
  PLANNING_MODEL: "planning",
  MODE_ID: "idModeSegmentedButton",
  NAME_ID: "idNameInput",
  BRANCH_ID: "idBranchInput",
  TARGET_ID: "idTargetsSelect",
  ROWS_ID: "idRowsTable",
  ADD_ROW_ID: "idAddRowButton",
  REMOVE_ROW_ID: "idRemoveStoryRowButton",
  NOTICE_ID: "idOpenWorkRemainsOnAnActiveSprintMessageStrip",
  NOTICE_LIST_ID: "idOpenWorkList",
  REFUSAL_ID: "idRefusalPlanningMessageStrip",
  SAVE_ID: "idSaveSprintPlanningButton",
  CANCEL_ID: "idCancelSprintPlanningButton",
  ROW_ITEM_ID: "idStoryRowColumnListItem",
  STORY_ID_INPUT_ID: "idStoryIdInput",
  TYPE_SELECT_ID: "idFricewTypesSelect",
  DESCRIPTION_ID: "idDescriptionTextArea",
  SHIPS_UI_ID: "idShipsUiCheckBox",
  INCOMPLETE_STRIP_ID: "idCurrentInitiativeIncompleteStoriesMessageStrip",
  MERGE_COMMIT_ID: "idMergeCommitInput",
  TAG_ID: "idTagInput",
  CONFIRM_ID: "idCompleteSprintConfirmButton",
  CANCEL_COMPLETION_ID: "idCancelCompletionButton",
  COMPLETION_REFUSAL_ID: "idRefusalCompletionMessageStrip",
  /** The page strip the dialog's notice replaced, which must not come back. */
  RETIRED_PAGE_STRIP_ID: "idPriorSprintOpenWorkTextMessageStrip",
  STORY_ID_TAKEN: "This story ID is already used in the workspace",
  SHIPS_UI_UNSET: "Ships UI: not answered yet, tick or clear it",
  /** A warning box carries no value state of its own; its title names it. */
  WARNING_TITLE: "Warning",
} as const;

/** The seed's one sprint and the open work it holds, as the dialogs name them. */
export const SEED_SPRINT = {
  NAME: "W1-S1",
  OPEN_STORY: "journey-board/STORY-2",
  TAKEN_STORY_ID: "STORY-1",
  LAST_STORY: "journey-board/STORY-3",
} as const;

/**
 * Plan Sprint over the seed: the defaults it proposes, the three rows it
 * saves, and what the page shows once they land.
 */
export const PLAN = {
  MODE: "plan",
  NAME: "W1-S2",
  BRANCH: "sprint/W1-S2",
  ROWS: [
    { storyId: "STORY-4", fricewType: "Form", description: "A form story", shipsUi: null },
    {
      storyId: "STORY-5",
      fricewType: "Enhancement",
      description: "An enhancement story",
      shipsUi: false,
    },
    {
      storyId: "STORY-6",
      fricewType: "Interface",
      description: "An interface story",
      shipsUi: false,
    },
  ],
  STORIES: ["journey-board/STORY-4", "journey-board/STORY-5", "journey-board/STORY-6"],
  /** The row a Form type ticks as shipping UI with no click. */
  SELF_TICKED_ROW: 0,
  ACTIVITY_KIND: "sprintPlanned",
  STORIES_AFTER: 7,
  ACTIVITIES_AFTER: 6,
} as const;

/** Add Story onto the seed's sprint, and what the page shows once it lands. */
export const ADD = {
  MODE: "story",
  ROW: {
    storyId: "STORY-7",
    fricewType: "Report",
    description: "A report story",
    shipsUi: null,
  },
  STORY: "journey-board/STORY-7",
  TOAST: "Saved to sprint W1-S1",
  ACTIVITY_KIND: "storyAdded",
  STORIES_AFTER: 4,
  ACTIVITIES_AFTER: 5,
} as const;

/** A plan whose third row is dragged to the top before Save, and the order stored. */
export const REORDER = {
  NAME: "W1-S3",
  ROWS: [
    {
      storyId: "STORY-8",
      fricewType: "Enhancement",
      description: "Typed first",
      shipsUi: false,
    },
    {
      storyId: "STORY-9",
      fricewType: "Interface",
      description: "Typed second",
      shipsUi: false,
    },
    {
      storyId: "STORY-10",
      fricewType: "Workflow",
      description: "Typed third",
      shipsUi: false,
    },
  ],
  FROM_ROW: 2,
  TO_ROW: 0,
  STORED: [
    { storyId: "STORY-10", position: 10 },
    { storyId: "STORY-8", position: 20 },
    { storyId: "STORY-9", position: 30 },
  ],
} as const;

/** The planning dialog's refusal when a row is saved with its fields unanswered. */
export const REFUSED = {
  ROW_MISSING: ["Row 1:", "Story ID", "Description"],
} as const;

/**
 * Completion: the git facts typed, the toast a clean close shows, and the
 * sprint planned once no sprint is Active, which nothing pre-fills.
 */
export const COMPLETE = {
  MERGE_COMMIT: "0a1b2c3",
  TAG: "v1.2",
  /** Blank to the server, which trims it, though the input holds a character. */
  BLANK_MERGE_COMMIT: " ",
  MERGE_COMMIT_REFUSED: "requires its merge commit",
  TOAST: "Saved",
  STATUS: "Active",
  /** The warning the write returns, which the page must never show. */
  INCOMPLETE_WORK: "completed with open work",
  NO_SPRINT_NAME: "",
  NO_SPRINT_BRANCH: "sprint/",
  NEXT_NAME: "W2-S1",
  NEXT_BRANCH: "sprint/W2-S1",
  NEXT_ROW: {
    storyId: "STORY-11",
    fricewType: "Enhancement",
    description: "Planned with no sprint Active",
    shipsUi: false,
  },
  NEXT_TOAST: "Saved to sprint W2-S1",
  /** The later sprints closed first, each handing the header to the one before. */
  HAND_BACK: [
    { mergeCommit: "1b2c3d4", tag: "v1.3", current: "W1-S2" },
    { mergeCommit: "2c3d4e5", tag: "v1.4", current: "W1-S1" },
  ],
} as const;
