// Named inputs for the Project View unit tests: the paths the service binds and
// the rows a stubbed store hands back. The journey's expectations live in page/.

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

/** The next-action tiers the formatter maps, plus one the store never holds. */
export const DISPLAY_CODE = {
  TIER_RESUMING: 1,
  TIER_FRESH: 2,
  TIER_OPTIONAL_ONLY: 3,
  TIER_UNKNOWN: 4,
} as const;

/** Failed-test counts a gate run can report; a run never read carries none. */
export const GATE_FAILURES = {
  NONE: 0,
  ONE: 1,
} as const;

/** The bare hash's query names no story. */
export const CHAIN_ROUTE = {
  STORY_REF: "financial-planner/CNV-002",
  HASH: "?story=financial-planner/CNV-002",
  BARE_HASH: "",
  CHAINLESS_HASH: "?story=financial-planner/ENH-001",
  NEWEST_HASH: "?story=financial-planner/FRM-004",
  OLDER_HASH: "?story=financial-planner/RPT-001",
  HISTORY_DIRECTION: "Unknown",
  ROUTE_INFO: {
    "?story=financial-planner/RPT-001": {
      name: "ProjectView",
      arguments: { "?query": { story: "financial-planner/RPT-001" } },
    },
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

/** The page's own row: its key, the story its next action names, and its current sprint. */
export const PAGE_ROW = {
  ID: "5e0d0003-0000-4000-8000-000000000001",
  PATH: "/ProjectView(5e0d0003-0000-4000-8000-000000000001)",
  NEXT_ACTION_STORY: "financial-planner/CNV-001",
  CURRENT_INITIATIVE_ID: "5e0d0004-0000-4000-8000-000000000003",
  CURRENT_INITIATIVE_PATH: "/Initiatives(5e0d0004-0000-4000-8000-000000000003)",
} as const;

/**
 * One workspace's stories, each keyed by its Milestone. The next action's story
 * is neither the first nor the last, so neither end passes as the default.
 */
export const STORY_ROW = {
  CHAINLESS: {
    ID: "5e0d0005-0000-4000-8000-000000000001",
    story: "financial-planner/ENH-001",
  },
  OLDER: {
    ID: "5e0d0005-0000-4000-8000-000000000002",
    story: "financial-planner/RPT-001",
  },
  NEXT_ACTION: {
    ID: "5e0d0005-0000-4000-8000-000000000003",
    story: "financial-planner/CNV-001",
  },
  NEWEST: {
    ID: "5e0d0005-0000-4000-8000-000000000004",
    story: "financial-planner/FRM-004",
  },
  UNKNOWN: "financial-planner/ENH-099",
  OTHER_WORKSPACE: "project-tracker/CNV-001",
} as const;

/** The stories as the stories navigation returns them, in the server's order (newest last), and that order's sort keys. */
export const STORY_ORDER = {
  ROWS: [
    STORY_ROW.CHAINLESS,
    STORY_ROW.OLDER,
    STORY_ROW.NEXT_ACTION,
    STORY_ROW.NEWEST,
  ],
  SORT: ["sprintPosition asc", "position asc"],
  NAVIGATION: "/ProjectView(5e0d0003-0000-4000-8000-000000000001)/stories",
} as const;

/** The containers a chain binds to: each story's Milestone, by its key. */
export const MILESTONE_PATH = {
  CHAINLESS: "/Milestones(5e0d0005-0000-4000-8000-000000000001)",
  OLDER: "/Milestones(5e0d0005-0000-4000-8000-000000000002)",
  NEXT_ACTION: "/Milestones(5e0d0005-0000-4000-8000-000000000003)",
  NEWEST: "/Milestones(5e0d0005-0000-4000-8000-000000000004)",
} as const;

/**
 * Each story's sprint-build Task. The store lists the next action's other stage
 * first and another story's build before its own, so an unfiltered or half-filtered
 * read returns a wrong Task; the newest story holds a stage but no build.
 */
export const SPRINT_BUILD_TASK = {
  OLDER_ID: "5e0d0006-0000-4000-8000-000000000001",
  NEXT_ACTION_ID: "5e0d0006-0000-4000-8000-000000000002",
  OLDER_PATH: "/Tasks(5e0d0006-0000-4000-8000-000000000001)",
  NEXT_ACTION_PATH: "/Tasks(5e0d0006-0000-4000-8000-000000000002)",
  BY_MILESTONE: {
    "5e0d0005-0000-4000-8000-000000000002": "5e0d0006-0000-4000-8000-000000000001",
    "5e0d0005-0000-4000-8000-000000000003": "5e0d0006-0000-4000-8000-000000000002",
  } as Record<string, string>,
  STORE: [
    {
      ID: "5e0d0006-0000-4000-8000-000000000003",
      milestone_ID: "5e0d0005-0000-4000-8000-000000000003",
      step_code: "documentation",
    },
    {
      ID: "5e0d0006-0000-4000-8000-000000000001",
      milestone_ID: "5e0d0005-0000-4000-8000-000000000002",
      step_code: "sprint-build",
    },
    {
      ID: "5e0d0006-0000-4000-8000-000000000002",
      milestone_ID: "5e0d0005-0000-4000-8000-000000000003",
      step_code: "sprint-build",
    },
    {
      ID: "5e0d0006-0000-4000-8000-000000000004",
      milestone_ID: "5e0d0005-0000-4000-8000-000000000004",
      step_code: "documentation",
    },
  ],
} as const;

/** The navigations a chain or register table reads for itself, which the page read must never expand. */
export const PAGE_READ_NAVIGATION = {
  CHAIN_AND_REGISTERS: [
    "initiatives",
    "milestones",
    "tasks",
    "subtasks",
    "stories",
    "taskQueue",
    "recentCompletions",
    "defects",
    "decisions",
    "activities",
  ],
} as const;

/** The page's writes: each bound action's qualified name, and a refusal. */
export const PAGE_ACTION = {
  PLAN_SPRINT: "TrackerService.planSprint",
  SAVE_FOCUS: "TrackerService.saveFocus",
  ADD_NARRATIVE_ENTRY: "TrackerService.addNarrativeEntry",
  ADD_STORY: "TrackerService.addStory",
  COMPLETE: "TrackerService.complete",
  REFUSAL: "The sprint still holds open work",
} as const;

/**
 * What the page re-reads after each custom-dialog write lands, written out here
 * rather than imported: an oracle read from the source would move with it.
 * Every write moves the open-work lists the Complete Sprint warning reads; Plan
 * Sprint and completion also move the sprint and the health.
 */
export const INITIATIVE_REREAD = {
  PLAN_SPRINT: [
    { $PropertyPath: "currentInitiativeID" },
    { $PropertyPath: "currentInitiativeName" },
    { $PropertyPath: "currentInitiativeStatus" },
    { $PropertyPath: "currentInitiativeStatusCriticality" },
    { $PropertyPath: "currentInitiativeIncompleteStories" },
    { $PropertyPath: "priorSprintOpenWork" },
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
    { $PropertyPath: "health" },
    { $PropertyPath: "healthCriticality" },
    { $PropertyPath: "healthSummary" },
    { $PropertyPath: "healthReasonsText" },
    { $NavigationPropertyPath: "stories" },
    { $NavigationPropertyPath: "taskQueue" },
    { $NavigationPropertyPath: "activities" },
  ],
  COMPLETE: [
    { $PropertyPath: "currentInitiativeID" },
    { $PropertyPath: "currentInitiativeName" },
    { $PropertyPath: "currentInitiativeStatus" },
    { $PropertyPath: "currentInitiativeStatusCriticality" },
    { $PropertyPath: "currentInitiativeIncompleteStories" },
    { $PropertyPath: "priorSprintOpenWork" },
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
    { $PropertyPath: "health" },
    { $PropertyPath: "healthCriticality" },
    { $PropertyPath: "healthSummary" },
    { $PropertyPath: "healthReasonsText" },
    { $NavigationPropertyPath: "stories" },
    { $NavigationPropertyPath: "taskQueue" },
    { $NavigationPropertyPath: "activities" },
  ],
  ADD_STORY: [
    { $PropertyPath: "currentInitiativeIncompleteStories" },
    { $PropertyPath: "priorSprintOpenWork" },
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
    { $NavigationPropertyPath: "stories" },
    { $NavigationPropertyPath: "taskQueue" },
    { $NavigationPropertyPath: "activities" },
  ],
  WHOLE_ROW: { $NavigationPropertyPath: "" },
} as const;

/**
 * Three sprints of one workspace. The Complete one is never a target, yet its
 * story still counts as taken, because a story ID is unique workspace-wide.
 */
export const PLANNING_ID = {
  COMPLETE: "5e0d0007-0000-4000-8000-000000000001",
  PRIOR_ACTIVE: "5e0d0007-0000-4000-8000-000000000002",
  CURRENT: "5e0d0007-0000-4000-8000-000000000003",
} as const;

/** The page a sprint is planned from, as the dialog reads it fresh on open. */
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
  priorSprintOpenWork: [],
} as const;

/** Sprint names the dialog pre-fills from, and what it must pre-fill from each. */
export const PLANNING_NAME = {
  CURRENT: "W1-S3",
  NEXT: "W1-S4",
  NEXT_BRANCH: "sprint/W1-S4",
  FIRST: "W1-S1",
  SECOND: "W1-S2",
  SECOND_BRANCH: "sprint/W1-S2",
  CURRENT_WITH_TITLE: "W1-S3 Ingestion Rework",
  NINTH: "W1-S9",
  TENTH: "W1-S10",
  TENTH_BRANCH: "sprint/W1-S10",
  BRANCH_PREFIX: "sprint/",
  TYPED: "Planning Rework",
  TARGET_NAME: "W1-S2",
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
  GOAL: "Close the planning form",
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
 * The bound operations the custom dialogs must reach: Plan Sprint on the page's
 * own workspace, Add Story on the sprint picked as target (here not the current
 * one), completion on the current sprint. The workspace's key is the page row's.
 */
export const WRITE_PATH = {
  PLAN_SPRINT: `/Workspaces(${PAGE_ROW.ID})/TrackerService.planSprint(...)`,
  ADD_STORY: `/Initiatives(${PLANNING_ID.PRIOR_ACTIVE})/TrackerService.addStory(...)`,
  COMPLETE: `/Initiatives(${PAGE_ROW.CURRENT_INITIATIVE_ID})/TrackerService.complete(...)`,
} as const;

/**
 * What the planning read must ask for: the current sprint and the open work on
 * the page row, and every sprint with its status, name and stories' IDs.
 */
export const PLANNING_READ = {
  SELECTED: ["currentInitiativeID", "currentInitiativeName", "priorSprintOpenWork"],
  EXPANDED: ["initiatives", "status_code", "name", "milestones", "storyId"],
} as const;

/** What the completion dialog submits. */
export const COMPLETION_INPUT = {
  MERGE_COMMIT: "a74e40e",
  TAG: "v1.3",
} as const;

/**
 * The refusals a stubbed server raises on a dialog write, the targets they
 * name, and the key a write that landed but failed its page re-read rejects under.
 */
export const PLANNING_FAILURE = {
  STORY_DUPLICATE: "Story CNV-001 already exists in this workspace",
  NOT_ACTIVE: "W1-S1 is Complete; add the story to W1-S2 or W1-S3",
  MERGE_COMMIT_REQUIRED: "A merge commit is required to complete a sprint",
  MERGE_COMMIT_TARGET: "mergeCommit",
  MERGE_COMMIT_PATH_TARGET: "/Initiatives(ID=init-current)/TrackerService.complete(...)/mergeCommit",
  UNKNOWN_TARGET: "stories/0/storyId",
  TAG_REQUIRED: "A tag is required to complete a sprint",
  TAG_TARGET: "tag",
  NO_STORIES: "A sprint needs at least one story.",
  STORIES_TARGET: "stories",
  BRANCH_REQUIRED: "Provide the missing value.",
  BRANCH_TARGET: "branch",
  SEVERAL_REFUSED: "Multiple errors occurred",
  REFRESH_FAILED: "pageRefreshFailed",
} as const;

/**
 * A server error body that folds several refusals under a targetless summary,
 * the first aimed at no dialog field, then the tag input, then the merge commit input.
 */
export const SERVER_REFUSAL = {
  FOLDED: {
    message: PLANNING_FAILURE.SEVERAL_REFUSED,
    details: [
      { message: PLANNING_FAILURE.STORY_DUPLICATE, target: PLANNING_FAILURE.UNKNOWN_TARGET },
      { message: PLANNING_FAILURE.TAG_REQUIRED, target: PLANNING_FAILURE.TAG_TARGET },
      { message: PLANNING_FAILURE.MERGE_COMMIT_REQUIRED, target: PLANNING_FAILURE.MERGE_COMMIT_TARGET },
    ],
  },
} as const;

/**
 * The messages a landed write leaves in the message model: the open-work
 * warning a sprint save raises, the one completion raises, and an error and a
 * warning some other write left behind.
 */
export const PLANNING_MESSAGE = {
  OPEN_WORK: "W1-S4 was planned while earlier sprints still hold open work: W1-S3/CNV-001",
  INCOMPLETE_WORK: "The sprint was completed with open work on: journey-board/STORY-2.",
  UNRELATED_ERROR: "Focus could not be saved",
  STALE_WARNING: "W1-S3 was planned while earlier sprints still hold open work: W1-S2/CNV-002",
} as const;

/** The open work an earlier Active sprint still holds when a sprint is planned. */
export const PRIOR_SPRINT = {
  OPEN_WORK: [{ storyRef: "W1-S3/CNV-001", initiativeName: "W1-S3" }],
} as const;

/** The texts a missing-field check resolves, and a row left half answered. */
export const MISSING_FIELDS = {
  TEXTS: {
    sprintName: "Sprint Name",
    sprintBranch: "Branch",
    storyId: "Story ID",
    storyType: "Type",
    storyDescription: "Description",
    storyShipsUi: "Ships UI",
    planningTargetMissing: "Sprint to add the story to",
    planningRowsMissing: "Stories: at least one row",
  } as Readonly<Record<string, string>>,
  ROW_PATTERN: "Row {0}: {1}",
  SPRINT_PATTERN: "Sprint: {0}",
  ROW_KEY: "planningRowMissing",
  UNANSWERED_ROW: {
    storyId: "ENH-031",
    fricewType: "",
    description: "Row with gaps",
    shipsUi: null,
  },
  EXPECTED_UNANSWERED: "Row 2: Type, Ships UI",
  EXPECTED_BLANK_SPRINT: "Sprint: Sprint Name, Branch",
  EXPECTED_FRESH_ROW: "Row 1: Story ID, Type, Description, Ships UI",
  EXPECTED_NO_TARGET: "Sprint to add the story to",
  EXPECTED_NO_ROWS: "Stories: at least one row",
} as const;

/**
 * The custom dialogs as the controller opens and closes them: each fragment, the
 * JSON model its inputs bind to, its dialog id, and the two planning modes.
 */
export const PAGE_DIALOG = {
  PLANNING_FRAGMENT: "com.lifeos.projecttracker.projectview.view.SprintPlanningDialog",
  PLANNING_MODEL: "planning",
  PLANNING_DIALOG_ID: "idSprintPlanningDialog",
  COMPLETION_FRAGMENT: "com.lifeos.projecttracker.projectview.view.CompleteInitiativeDialog",
  COMPLETION_MODEL: "form",
  COMPLETION_DIALOG_ID: "idCompleteSprintDialog",
  PLAN_MODE: "plan",
  STORY_MODE: "story",
  BUSY: "/busy",
  READ_FAILED_KEY: "readFailed",
} as const;

/** The stories a completion would leave open, as the warning strip names them. */
export const INCOMPLETE_WORK = {
  STORIES: ["journey-board/STORY-2", "journey-board/STORY-5"],
  TEXT_KEY: "incompleteWorkWarning",
} as const;

/** The two chain containers the page detaches when no story is shown, by control id. */
export const CHAIN_CONTAINER = {
  STORY: "idChainStoryVBox",
  BUILD_TASK: "idChainBuildTaskVBox",
} as const;
