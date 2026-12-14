/**
 * The project view's OData entry point, the row properties the controller
 * reads off it, its page-level UI state, and the sets a chain container binds.
 */
export const PROJECT_VIEW = {
  PATH: "/ProjectView",
  UI_MODEL: "ui",
  NEXT_ACTION_STORY: "nextActionStory",
  CURRENT_INITIATIVE_ID: "currentInitiativeID",
  MILESTONES_PATH: "/Milestones",
  TASKS_PATH: "/Tasks",
  INITIATIVES_PATH: "/Initiatives",
  WORKSPACES_PATH: "/Workspaces",
  KEY: "ID",
} as const;

/**
 * The page read selects only what the controller itself reads; every table
 * reads its own navigation, so nothing is expanded here.
 */
export const PAGE_READ = {
  PARAMETERS: {
    $select: "ID,nextActionStory,currentInitiativeID",
  },
} as const;

/**
 * The story list the default is picked from, in the Stories table's order,
 * and the stage whose steps the Subtasks table lists.
 */
export const STORY_READ = {
  NAVIGATION: "stories",
  PARAMETERS: {
    $select: "ID,story",
    $orderby: "sprintPosition,position",
  },
  TASKS_NAVIGATION: "tasks",
  BUILD_TASK_PARAMETERS: {
    $select: "ID",
    $filter: "step_code eq 'sprint-build'",
  },
} as const;

/** History direction Unknown, so a story pick adds no back step. */
export const CHAIN = {
  STORY_PARAMETER: "story",
  QUERY_PARAMETER: "?query",
  HISTORY_DIRECTION: "Unknown",
  MODEL: "chain",
  STORY_CONTAINER_ID: "idChainStoryVBox",
  BUILD_TASK_CONTAINER_ID: "idChainBuildTaskVBox",
  DEFAULTS: {
    storyRef: null,
    buildTaskId: null,
    failed: false,
  },
} as const;

/** The page's FE-generated writes, by qualified action name. */
export const PAGE_ACTION = {
  SAVE_FOCUS: "TrackerService.saveFocus",
  ADD_NARRATIVE_ENTRY: "TrackerService.addNarrativeEntry",
} as const;

/**
 * The page paths each custom-dialog write can move, grouped by the page area
 * they feed, so the per-write lists below cannot drift apart.
 */
const REFRESH_PATHS = {
  CURRENT_INITIATIVE: [
    { $PropertyPath: "currentInitiativeID" },
    { $PropertyPath: "currentInitiativeName" },
    { $PropertyPath: "currentInitiativeStatus" },
    { $PropertyPath: "currentInitiativeStatusCriticality" },
  ],
  OPEN_WORK: [
    { $PropertyPath: "currentInitiativeIncompleteStories" },
    { $PropertyPath: "priorSprintOpenWork" },
  ],
  NEXT_ACTION: [
    { $PropertyPath: "nextActionStory" },
    { $PropertyPath: "nextActionStepCode" },
    { $PropertyPath: "nextActionLabel" },
    { $PropertyPath: "nextActionDescription" },
    { $PropertyPath: "nextActionKind" },
    { $PropertyPath: "nextActionKindCriticality" },
    { $PropertyPath: "nextActionDriver" },
    { $PropertyPath: "nextActionStatus" },
    { $PropertyPath: "nextActionStatusText" },
    { $PropertyPath: "nextActionStatusCriticality" },
    { $PropertyPath: "nextActionTier" },
  ],
  HEALTH: [
    { $PropertyPath: "health" },
    { $PropertyPath: "healthCriticality" },
    { $PropertyPath: "healthSummary" },
    { $PropertyPath: "healthReasonsText" },
  ],
  TABLES: [
    { $NavigationPropertyPath: "stories" },
    { $NavigationPropertyPath: "taskQueue" },
    { $NavigationPropertyPath: "activities" },
  ],
} as const;

/**
 * What each custom-dialog write changes on the page, which the page re-reads
 * after it lands. A whole-row re-read would reload every table on the page.
 */
export const INITIATIVE_SIDE_EFFECTS = {
  PLAN_SPRINT: [
    ...REFRESH_PATHS.CURRENT_INITIATIVE,
    ...REFRESH_PATHS.OPEN_WORK,
    ...REFRESH_PATHS.NEXT_ACTION,
    ...REFRESH_PATHS.HEALTH,
    ...REFRESH_PATHS.TABLES,
  ],
  COMPLETE: [
    ...REFRESH_PATHS.CURRENT_INITIATIVE,
    ...REFRESH_PATHS.OPEN_WORK,
    ...REFRESH_PATHS.NEXT_ACTION,
    ...REFRESH_PATHS.HEALTH,
    ...REFRESH_PATHS.TABLES,
  ],
  ADD_STORY: [
    ...REFRESH_PATHS.OPEN_WORK,
    ...REFRESH_PATHS.NEXT_ACTION,
    ...REFRESH_PATHS.TABLES,
  ],
} as const;

/**
 * The custom dialogs' writes, as deferred operation paths bound below a row:
 * Plan Sprint on the Workspace, Add Story and completion on the sprint. KEYS
 * are the i18n messages a save shows; REFRESH_FAILED is also the rejection
 * sentinel _showRefusal matches on, so a failed re-read is not shown as a refusal.
 */
export const DIALOG_ACTION = {
  PLAN_SPRINT: "TrackerService.planSprint(...)",
  ADD_STORY: "TrackerService.addStory(...)",
  COMPLETE: "TrackerService.complete(...)",
  KEYS: {
    REFRESH_FAILED: "pageRefreshFailed",
    COMPLETION_SAVED: "completionSaved",
    WARNED: "sprintPlanWarned",
    PLANNING_SAVED: "planningSaved",
  },
} as const;

/** The completion dialog: its fragment, the model its inputs bind to, and what it opens with. */
export const COMPLETION_DIALOG = {
  MODEL: "form",
  FRAGMENT:
    "com.lifeos.projecttracker.projectview.view.CompleteInitiativeDialog",
  DIALOG_ID: "idCompleteSprintDialog",
  FIELDS: ["mergeCommit", "tag"] as readonly string[],
  DEFAULTS: {
    mergeCommit: "",
    tag: "",
    busy: false,
  },
} as const;

/**
 * The planning dialog: its fragment and model, its modes, the types whose
 * rows open with Ships UI ticked, and the page read its pre-fills come from.
 */
export const SPRINT_PLANNING = {
  MODEL: "planning",
  FRAGMENT: "com.lifeos.projecttracker.projectview.view.SprintPlanningDialog",
  DIALOG_ID: "idSprintPlanningDialog",
  MODE: { PLAN: "plan", STORY: "story" },
  ACTIVE_STATUS: "Active",
  BRANCH_PREFIX: "sprint/",
  SHIPS_UI_TYPES: ["Form", "Report"] as readonly string[],
  FIELDS: ["name", "goal", "branch", "targetId"] as readonly string[],
  FIELD_LABELS: {
    name: "sprintName",
    branch: "sprintBranch",
    storyId: "storyId",
    fricewType: "storyType",
    description: "storyDescription",
    shipsUi: "storyShipsUi",
  } as Readonly<Record<string, string>>,
  REQUIRED_SPRINT_FIELDS: ["name", "branch"] as const,
  REQUIRED_ROW_FIELDS: [
    "storyId",
    "fricewType",
    "description",
    "shipsUi",
  ] as const,
  KEYS: {
    SPRINT_MISSING: "planningSprintMissing",
    ROW_MISSING: "planningRowMissing",
    TARGET_MISSING: "planningTargetMissing",
    ROWS_MISSING: "planningRowsMissing",
    FIELDS_MISSING: "planningFieldsMissing",
  },
  SOURCE_PARAMETERS: {
    $select: "ID,currentInitiativeID,currentInitiativeName,priorSprintOpenWork",
    $expand:
      "initiatives($select=ID,name,status_code;$orderby=position;$expand=milestones($select=ID,storyId))",
  },
} as const;

/** The i18n text key naming each next-action tier. */
export const TIER = {
  TEXT_KEY: {
    1: "tierResuming",
    2: "tierFresh",
    3: "tierOptionalOnly",
  } as Record<string, string>,
} as const;
