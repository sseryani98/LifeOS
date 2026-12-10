import { ACCEPTED_FRICEW_TYPES } from "./sprintPlanning.js";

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

/**
 * Each page write's parameters in dialog order. A sprint is born with its first
 * story, so Plan Sprint carries that story's fields flat beside the sprint's.
 */
export const EXPECTED_PARAMETERS = {
  SAVE_FOCUS: ["currentFocus"],
  ADD_NARRATIVE_ENTRY: ["kind", "text"],
  PLAN_SPRINT: [
    "name",
    "goal",
    "branch",
    "storyId",
    "fricewType",
    "description",
    "shipsUi",
  ],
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
  {
    action: PAGE_ACTION.PLAN_SPRINT,
    boundTo: BOUND_TO.PROJECT_VIEW,
    parameter: "goal",
  },
  {
    action: PAGE_ACTION.PLAN_SPRINT,
    boundTo: BOUND_TO.PROJECT_VIEW,
    parameter: "description",
  },
  {
    action: PAGE_ACTION.ADD_STORY,
    boundTo: BOUND_TO.INITIATIVES,
    parameter: "description",
  },
] as const;

/** The story fields both story-writing dialogs must block OK on while empty. */
export const STORY_PARAMETERS = [
  "storyId",
  "fricewType",
  "description",
  "shipsUi",
] as const;

/** The sprint fields Plan Sprint writes into required Initiative columns. */
export const SPRINT_REQUIRED_PARAMETERS = ["name", "branch"] as const;

/** The two git facts whose absence Complete answers under its own keys. */
export const GIT_FACT_PARAMETERS = ["mergeCommit", "tag"] as const;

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

/** The story types the type list offers, sorted by code as the reader returns them. */
export const FRICEW_TYPE_OPTIONS = [...ACCEPTED_FRICEW_TYPES].sort();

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
  PLAN_SPRINT: {
    properties: [
      "in/currentInitiativeID",
      "in/currentInitiativeName",
      "in/healthSummary",
      "in/nextActionTier",
    ],
    entities: ["in/stories", "in/taskQueue", "in/activities"],
  },
} as const;

/** Both story-writing dialogs, each with the entity it is bound to. */
export const STORY_DIALOGS = [
  [PAGE_ACTION.PLAN_SPRINT, BOUND_TO.PROJECT_VIEW],
  [PAGE_ACTION.ADD_STORY, BOUND_TO.INITIATIVES],
] as const;

/** Each ProjectView-bound write with the side effects it must declare. */
export const SIDE_EFFECT_CASES = [
  [PAGE_ACTION.SAVE_FOCUS, EXPECTED_SIDE_EFFECTS.SAVE_FOCUS],
  [PAGE_ACTION.ADD_NARRATIVE_ENTRY, EXPECTED_SIDE_EFFECTS.ADD_NARRATIVE_ENTRY],
  [PAGE_ACTION.PLAN_SPRINT, EXPECTED_SIDE_EFFECTS.PLAN_SPRINT],
] as const;

/** The pre-fill Plan Sprint opens with over the migrated world, whose current sprint is W1-S3. */
export const MIGRATED_PLAN_DEFAULTS = {
  name: "W1-S4",
  branch: "sprint/W1-S4",
} as const;

/** A sprint whose number has one digit left, so its successor must carry over into two. */
export const NINTH_SPRINT = {
  name: "W1-S9",
  goal: "Close the first wave",
  branch: "sprint/W1-S9",
} as const;

/** The story the ninth sprint is born with; its ID is on no migrated sprint. */
export const NINTH_SPRINT_STORY = {
  storyId: "ENH-090",
  fricewType: "Enhancement",
  description: "Wave close-out",
  shipsUi: false,
} as const;

/** The pre-fill for a workspace with no sprint yet: no name to propose, the branch only its prefix. */
export const NO_SPRINT_PLAN_DEFAULTS = {
  name: "",
  branch: "sprint/",
} as const;

/** The pre-fill once the ninth sprint is current: the number incremented, not a character. */
export const NINTH_SPRINT_SUCCESSOR_DEFAULTS = {
  name: "W1-S10",
  branch: "sprint/W1-S10",
} as const;
