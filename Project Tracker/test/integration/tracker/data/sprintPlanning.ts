import { SPRINT, RETIRED_FRICEW_TYPE } from "../../migration/data/financialPlannerSnapshot.js";
import { ACTORS, STORY_REFERENCE } from "../../../shared/data/world.js";
import { INITIATIVE_STATUS } from "../../../shared/data/workspaceHeader.js";

import { NEXT_SPRINT, NEXT_SPRINT_STORIES } from "../../../shared/data/sprintPlanning.js";

import { BACKLOG_STORY_ID } from "./migrationStories.js";

/** The two bound actions the sprint-planning dialog writes through, as OData names them. */
export const SPRINT_PLANNING_ACTION = {
  PLAN_SPRINT: "TrackerService.planSprint",
  ADD_STORY: "TrackerService.addStory",
} as const;

/** The two activity kinds the dialog may write, one per write. */
export const SPRINT_PLANNING_KIND = {
  SPRINT_PLANNED: "sprintPlanned",
  STORY_ADDED: "storyAdded",
} as const;

/** The identity every dialog write is recorded under, whoever called it. */
export const FORM_ACTOR = ACTORS.SANDRO;

/** The identity the in-process verb leg declares, so its writes are told apart from the form's. */
export const VERB_ACTOR = ACTORS.IMPLEMENTER;

/** The sprint statuses a planned or targeted sprint is read back in. */
export const SPRINT_STATUS = INITIATIVE_STATUS;

/** The six story types the code list accepts, in the order the refusal names them. */
export const ACCEPTED_FRICEW_TYPES = [
  "Interface",
  "Conversion",
  "Enhancement",
  "Form",
  "Report",
  "Workflow",
] as const;

/**
 * A name the workspace already holds. The migrated sprints carry their board title, so
 * the bare "W1-S3" is free and only the full name collides.
 */
export const REUSED_SPRINT_NAME = SPRINT.W1_S3;

/** A branch left blank, which counts as missing rather than as a value. */
export const EMPTY_BRANCH = "";

/** The story Add Story puts onto the live sprint. */
export const ADDED_STORY = {
  storyId: "ENH-010",
  fricewType: "Enhancement",
  description: "Recurring transaction detection",
  shipsUi: false,
} as const;

/** A row reusing the migrated backlog story's identifier, which lives on another sprint. */
export const DUPLICATE_STORY_ROW = {
  storyId: BACKLOG_STORY_ID,
  fricewType: "Conversion",
  description: "A second carrier of a live identifier",
  shipsUi: false,
} as const;

/** Two valid rows and then the duplicate, so a partial commit would leave the first two behind. */
export const STORIES_WITH_TRAILING_DUPLICATE = [
  NEXT_SPRINT_STORIES[0],
  NEXT_SPRINT_STORIES[1],
  DUPLICATE_STORY_ROW,
] as const;

/** A row typed with the board's retired plural, which is not one of the six codes. */
export const BAD_TYPE_ROW = {
  storyId: "INT-009",
  fricewType: RETIRED_FRICEW_TYPE,
  description: "Typed with a value the code list does not hold",
  shipsUi: false,
} as const;

/** A row whose Ships UI was never set: the key is absent. */
export const ROW_WITHOUT_SHIPS_UI = {
  storyId: "ENH-012",
  fricewType: "Enhancement",
  description: "Ships UI never answered",
} as const;

/** The same row with Ships UI sent as an explicit null. */
export const ROW_WITH_NULL_SHIPS_UI = { ...ROW_WITHOUT_SHIPS_UI, shipsUi: null } as const;

/** Three rows as first typed, A then B then C. */
export const TYPED_ORDER = {
  A: { storyId: "ENH-021", fricewType: "Enhancement", description: "Row A", shipsUi: false },
  B: { storyId: "ENH-022", fricewType: "Enhancement", description: "Row B", shipsUi: false },
  C: { storyId: "ENH-023", fricewType: "Enhancement", description: "Row C", shipsUi: false },
} as const;

/** The same rows after C is moved above A, which is the order sent at save. */
export const FINAL_ORDER = [TYPED_ORDER.C, TYPED_ORDER.A, TYPED_ORDER.B] as const;

/** The positions every planned and added row must land on. */
export const EXPECTED_POSITION = {
  /** The migrated maximum is W1-S3's 30. */
  NEXT_SPRINT: 40,
  PLANNED_STORIES: [10, 20, 30],
  /** W1-S3 holds four stories at 10 to 40. */
  ADDED_STORY: 50,
} as const;

/** The chain a new Backlog story is given, by whether it ships UI. */
export const EXPECTED_CHAIN = {
  SHIPS_UI: { tasks: 9, subtasks: 7 },
  NO_UI: { tasks: 8, subtasks: 6 },
} as const;

/** The status code every materialised stage and step starts in. */
export const NOT_STARTED = "notStarted";

/** What the on-open notice and the save-time warning both name on the migrated world. */
export const EXPECTED_PRIOR_OPEN_WORK = [
  { initiativeName: SPRINT.W1_S3, storyRef: STORY_REFERENCE },
] as const;

/** The severity a warning must carry for the page to show it as a warning, not drop it as info. */
export const WARNING_SEVERITY = 3;

/** A story seeded onto a Complete sprint, whose open chain must never count as prior open work. */
export const STORY_ON_COMPLETE_SPRINT = {
  storyId: "ENH-032",
  fricewType_code: "Enhancement",
  description: "Reopened work on a closed sprint",
  shipsUi: false,
  position: 70,
} as const;

/** A sprint planned after the next one, while both it and the migrated sprint stay Active. */
export const THIRD_SPRINT = {
  name: "W1-S5",
  goal: "Loyalty statements",
  branch: "sprint/W1-S5",
} as const;

/** The one fresh story row of the third sprint. */
export const THIRD_SPRINT_STORIES = [
  {
    storyId: "ENH-033",
    fricewType: "Enhancement",
    description: "Loyalty statement export",
    shipsUi: false,
  },
] as const;

/** Every open story once the next sprint is planned beside the migrated one, sprint then story order. */
export const EXPECTED_TWO_SPRINT_OPEN_WORK = [
  { initiativeName: SPRINT.W1_S3, storyRef: STORY_REFERENCE },
  { initiativeName: NEXT_SPRINT.name, storyRef: "financial-planner/ENH-004" },
  { initiativeName: NEXT_SPRINT.name, storyRef: "financial-planner/RPT-005" },
  { initiativeName: NEXT_SPRINT.name, storyRef: "financial-planner/INT-008" },
] as const;

/** The warning's summary of that open work: one group per sprint, stories in position order. */
export const EXPECTED_TWO_SPRINT_SUMMARY =
  `${SPRINT.W1_S3} (financial-planner/CNV-001); ` +
  "W1-S4 (financial-planner/ENH-004, financial-planner/RPT-005, financial-planner/INT-008)";
