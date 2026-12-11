import {
  NEXT_SPRINT,
  NEXT_SPRINT_STORIES,
  ONE_STORY,
} from "../../../shared/data/sprintPlanning.js";

/** Story lists that carry at least one row, the single-row plan included. */
export const NON_EMPTY_STORY_LISTS = [
  { label: "one row", stories: ONE_STORY },
  { label: "three rows", stories: NEXT_SPRINT_STORIES },
] as const;

/** A plan with no rows, whether the list is empty, sent as null or left out. */
export const EMPTY_STORY_LISTS = [
  { label: "an empty list", stories: [] },
  { label: "null", stories: null },
  { label: "no list at all", stories: undefined },
] as const;

/** A sprint still Active beside the next one; the validator only joins names, so any name serves. */
export const LIVE_SPRINT_NAME = "W1-S3";

/** The sprints Add Story may still target once the next sprint is planned beside the migrated one. */
export const ACTIVE_SPRINT_NAMES = [LIVE_SPRINT_NAME, NEXT_SPRINT.name] as const;
