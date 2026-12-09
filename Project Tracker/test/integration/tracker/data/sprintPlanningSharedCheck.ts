import { NEXT_SPRINT_STORIES } from "../../../shared/data/sprintPlanning.js";

import {
  ROW_WITH_NULL_SHIPS_UI,
  ROW_WITHOUT_SHIPS_UI,
  STORIES_WITH_TRAILING_DUPLICATE,
} from "./sprintPlanning.js";

/**
 * A valid row and then one whose Ships UI is unanswered, both ways it can be
 * unanswered. The valid row first means a partial commit would leave it behind.
 */
export const UNANSWERED_SHIPS_UI_PLANS = [
  { label: "left out", stories: [NEXT_SPRINT_STORIES[0], ROW_WITHOUT_SHIPS_UI] },
  { label: "sent as null", stories: [NEXT_SPRINT_STORIES[0], ROW_WITH_NULL_SHIPS_UI] },
] as const;

/** Two fresh rows, then one reusing a live story identifier of the same workspace. */
export const PLAN_WITH_LIVE_STORY_ID = STORIES_WITH_TRAILING_DUPLICATE;

/** The two callers that write a planned sprint, as the cases name them. */
export const SPRINT_WRITE_PATH = {
  ACTION: "the planSprint action",
  VERB: "the plan_sprint verb",
} as const;
