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

/** The page's writes, by qualified action name. */
export const PAGE_ACTION = {
  PLAN_SPRINT: "TrackerService.planSprint",
  SAVE_FOCUS: "TrackerService.saveFocus",
  ADD_NARRATIVE_ENTRY: "TrackerService.addNarrativeEntry",
  ADD_STORY: "TrackerService.addStory",
  COMPLETE: "TrackerService.complete",
} as const;

/**
 * What an Initiative action changes on the page, which the page re-reads by
 * hand after it lands, or the header shows the closed sprint.
 */
export const INITIATIVE_SIDE_EFFECTS = {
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

/** The i18n text key naming each next-action tier. */
export const TIER = {
  TEXT_KEY: {
    1: "tierResuming",
    2: "tierFresh",
    3: "tierOptionalOnly",
  } as Record<string, string>,
} as const;
