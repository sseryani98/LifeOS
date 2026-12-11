import { SPRINT_STORY_ROW } from "./pageActions.js";

/** Plan Sprint's parameters on the Workspace, the rows riding in as one list. */
export const PLAN_SPRINT_SIGNATURE = [
  { name: "name", type: "Edm.String", maxLength: 60, collection: false },
  { name: "goal", type: "Edm.String", maxLength: null, collection: false },
  { name: "branch", type: "Edm.String", maxLength: 60, collection: false },
  {
    name: "stories",
    type: SPRINT_STORY_ROW.QUALIFIED_TYPE,
    maxLength: null,
    collection: true,
  },
] as const;

/** Add Story's four plain parameters on the sprint. */
export const ADD_STORY_SIGNATURE = [
  { name: "storyId", type: "Edm.String", maxLength: 30, collection: false },
  { name: "fricewType", type: "Edm.String", maxLength: 30, collection: false },
  { name: "description", type: "Edm.String", maxLength: null, collection: false },
  { name: "shipsUi", type: "Edm.Boolean", maxLength: null, collection: false },
] as const;

/** The fields one planned story row declares, in order. */
export const SPRINT_STORY_ROW_FIELDS = [
  { name: "storyId", type: "Edm.String", maxLength: 30, collection: false },
  { name: "fricewType", type: "Edm.String", maxLength: 30, collection: false },
  { name: "description", type: "Edm.String", maxLength: null, collection: false },
  { name: "shipsUi", type: "Edm.Boolean", maxLength: null, collection: false },
] as const;

/** Each row field's only annotation: its own label, and no field control. */
export const SPRINT_STORY_ROW_ANNOTATIONS = {
  storyId: { "@Common.Label": "{i18n>SprintStoryRow.storyId}" },
  fricewType: { "@Common.Label": "{i18n>SprintStoryRow.fricewType}" },
  description: { "@Common.Label": "{i18n>SprintStoryRow.description}" },
  shipsUi: { "@Common.Label": "{i18n>SprintStoryRow.shipsUi}" },
} as const;

/** The terms that would make FE build a parameter dialog's field: mandatory, multi-line, dropdown. */
export const GENERATED_FIELD_TERMS = [
  "@Common.FieldControl",
  "@UI.MultiLineText",
  "@Common.ValueList",
  "@Common.ValueListWithFixedValues",
] as const;

/** The term that pre-filled the generated Plan Sprint dialog from the server. */
export const DEFAULT_VALUES_TERM = "@Common.DefaultValuesFunction";

/** The single declaration kind Plan Sprint keeps: one action, on one entity. */
export const SINGLE_ACTION = ["Action"] as const;

/** The view field the on-open notice still reads its open work from. */
export const PRIOR_OPEN_WORK = "priorSprintOpenWork";
