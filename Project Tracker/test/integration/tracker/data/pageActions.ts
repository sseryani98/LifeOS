/** Where the service is served; a value list's CollectionPath is read relative to it. */
export const SERVICE_ROOT = "/service/trackerSvcs";

/** The page's writes, unqualified, as `$metadata` lists them. */
export const PAGE_ACTION = {
  SAVE_FOCUS: "saveFocus",
  ADD_NARRATIVE_ENTRY: "addNarrativeEntry",
  PLAN_SPRINT: "planSprint",
  ADD_STORY: "addStory",
  COMPLETE: "complete",
} as const;

/** The entities a page write can be bound to, unqualified. */
export const BOUND_TO = {
  PROJECT_VIEW: "ProjectView",
  INITIATIVES: "Initiatives",
  WORKSPACES: "Workspaces",
} as const;

/** Each page write's parameters in declared order, the binding parameter left out. */
export const EXPECTED_PARAMETERS = {
  SAVE_FOCUS: ["currentFocus"],
  ADD_NARRATIVE_ENTRY: ["kind", "text"],
  PLAN_SPRINT: ["name", "goal", "branch", "stories"],
  ADD_STORY: ["storyId", "fricewType", "description", "shipsUi"],
  COMPLETE: ["mergeCommit", "tag"],
} as const;

/** Every LargeString parameter a generated dialog must render as a multi-line field. */
export const MULTI_LINE_PARAMETERS = [
  {
    action: PAGE_ACTION.SAVE_FOCUS,
    boundTo: BOUND_TO.PROJECT_VIEW,
    parameter: "currentFocus",
  },
  {
    action: PAGE_ACTION.ADD_NARRATIVE_ENTRY,
    boundTo: BOUND_TO.PROJECT_VIEW,
    parameter: "text",
  },
] as const;

/** The value a mandatory parameter's field control carries in `$metadata`. */
export const MANDATORY_FIELD_CONTROL = "Mandatory";

/** The code-list column a value-list pick writes into the parameter. */
export const CODE_COLUMN = "code";

/** The path the focus dialog pre-fills from: the view's own stored focus. */
export const FOCUS_DEFAULT_PATH = "in/currentFocus";

/** The human narrative kinds, the only ones the narrative dialog may offer, by code. */
export const NARRATIVE_KIND_OPTIONS = [
  { code: "checkpoint", name: "Checkpoint" },
  { code: "lesson", name: "Lesson" },
  { code: "statusUpdate", name: "Status Update" },
] as const;

/**
 * What each ProjectView-bound write changes on the page, as side-effect paths.
 * Listed is the floor, not the whole: a write may refresh more than this.
 */
export const EXPECTED_SIDE_EFFECTS = {
  SAVE_FOCUS: {
    properties: ["in/currentFocus", "in/currentFocusChangedAt"],
    entities: ["in/activities"],
  },
  ADD_NARRATIVE_ENTRY: {
    properties: [],
    entities: ["in/activities"],
  },
} as const;

/** Each ProjectView-bound write with the side effects it must declare. */
export const SIDE_EFFECT_CASES = [
  [PAGE_ACTION.SAVE_FOCUS, EXPECTED_SIDE_EFFECTS.SAVE_FOCUS],
  [PAGE_ACTION.ADD_NARRATIVE_ENTRY, EXPECTED_SIDE_EFFECTS.ADD_NARRATIVE_ENTRY],
] as const;

/** The surface the custom dialogs retire from `$metadata`, by unqualified name. */
export const RETIRED_SURFACE = {
  DEFAULTS_FUNCTION: "planSprintDefaults",
  DEFAULTS_TYPE: "PlanSprintDefaults",
  OPEN_WORK_TEXT: "priorSprintOpenWorkText",
} as const;

/** The row type Plan Sprint's `stories` carries, and the fields each row declares in order. */
export const SPRINT_STORY_ROW = {
  TYPE: "SprintStoryRow",
  QUALIFIED_TYPE: "TrackerService.SprintStoryRow",
  FIELDS: ["storyId", "fricewType", "description", "shipsUi"],
} as const;
