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

/** The error each failed read around an Initiative action shows, as the messaging fake records it. */
export const PAGE_ACTION_FAILURE = {
  INITIATIVE_READ: "showError:currentInitiativeReadFailed",
  REFRESH: "showError:pageRefreshFailed",
} as const;

/**
 * What the page re-reads after each Initiative action lands, written out here
 * rather than imported: an oracle read from the source would move with it.
 */
export const INITIATIVE_REREAD = {
  COMPLETE: [
    { $PropertyPath: "currentInitiativeID" },
    { $PropertyPath: "currentInitiativeName" },
    { $PropertyPath: "currentInitiativeStatus" },
    { $PropertyPath: "currentInitiativeStatusCriticality" },
    { $PropertyPath: "priorSprintOpenWorkText" },
    { $PropertyPath: "health" },
    { $PropertyPath: "healthCriticality" },
    { $PropertyPath: "healthSummary" },
    { $PropertyPath: "healthReasonsText" },
    { $NavigationPropertyPath: "stories" },
    { $NavigationPropertyPath: "activities" },
  ],
  ADD_STORY: [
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
} as const;
