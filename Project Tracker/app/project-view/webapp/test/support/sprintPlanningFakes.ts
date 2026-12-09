// Builds the planning dialog's logic class over a page snapshot, and its story
// rows.

import SprintPlanningForm from "com/lifeos/projecttracker/projectview/model/SprintPlanningForm";
import type {
  PlanningSource,
  SprintStory,
} from "com/lifeos/projecttracker/projectview/model/types";

import { PLANNING_PAGE, SPRINT_STORIES, STORY_TEXT } from "../data/constants";

/**
 * Builds a fresh copy of the planning page, so no test sees another's edits.
 * @param overrides page values to replace, such as the current sprint's name
 * @returns the page snapshot the dialog is built from
 */
export const buildPlanningSource = (
  overrides: Partial<PlanningSource> = {},
): PlanningSource => ({
  ...(JSON.parse(JSON.stringify(PLANNING_PAGE)) as PlanningSource),
  ...overrides,
});

/**
 * Builds the dialog's logic class over the planning page.
 * @param overrides page values to replace
 * @returns the logic class instance
 */
export const buildForm = (overrides: Partial<PlanningSource> = {}): SprintPlanningForm =>
  new SprintPlanningForm(buildPlanningSource(overrides));

/**
 * Builds the three valid story rows, as fresh copies in typed order.
 * @returns the rows
 */
export const buildSprintStories = (): SprintStory[] =>
  SPRINT_STORIES.ROWS.map(row => ({ ...row }));

/**
 * Builds one valid row per story ID given, in that order.
 * @param storyIds the ID each row is typed with
 * @returns the rows
 */
export const buildRowsWithIds = (storyIds: readonly string[]): SprintStory[] =>
  storyIds.map(storyId => ({
    storyId,
    fricewType: SPRINT_STORIES.ROWS[0].fricewType,
    description: STORY_TEXT.DESCRIPTION,
    shipsUi: false,
  }));
