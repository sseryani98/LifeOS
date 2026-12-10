// Sprint-planning fixtures shared by the unit, integration and protocol tiers.

/** Every key a sprint-planning write is refused or warned under, the reused ones included. */
export const SPRINT_PLANNING_KEY = {
  PRIOR_INITIATIVE_OPEN: "frm.sprint.priorInitiativeOpen",
  INITIATIVE_NOT_ACTIVE: "frm.story.initiativeNotActive",
  STORY_DUPLICATE: "verb.story.duplicate",
  INITIATIVE_DUPLICATE: "verb.initiative.duplicate",
  NOT_IN_CODE_LIST: "verb.value.notInCodeList",
  MANDATORY: "ASSERT_MANDATORY",
} as const;

/** The sprint planned on top of the migrated world. Its goal is optional; the other two are not. */
export const NEXT_SPRINT = {
  name: "W1-S4",
  goal: "Points valuation",
  branch: "sprint/W1-S4",
} as const;

/**
 * Three story rows in entry order, exactly one shipping UI, none of them on the
 * migrated board. Both the dialog and the verb plan these.
 */
export const NEXT_SPRINT_STORIES = [
  {
    storyId: "ENH-004",
    fricewType: "Enhancement",
    description: "Points valuation engine",
    shipsUi: false,
  },
  {
    storyId: "RPT-005",
    fricewType: "Report",
    description: "Points valuation report",
    shipsUi: true,
  },
  {
    storyId: "INT-008",
    fricewType: "Interface",
    description: "Loyalty programme feed",
    shipsUi: false,
  },
] as const;

/** The one story row of a single-story sprint. */
export const ONE_STORY = [NEXT_SPRINT_STORIES[0]] as const;

/** The story a sprint planned through the page is born with. */
export const FIRST_STORY = NEXT_SPRINT_STORIES[0];
