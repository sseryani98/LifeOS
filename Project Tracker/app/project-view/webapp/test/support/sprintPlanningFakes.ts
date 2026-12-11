// Builds the planning dialog's logic class over a page snapshot, and its story
// rows. The class is loaded per test, so a spec that cannot load it fails by
// name instead of taking every other unit spec down with it.

import type SprintPlanningForm from "com/lifeos/projecttracker/projectview/model/SprintPlanningForm";
import type {
  PlanningSource,
  PlanningStoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";

import {
  MISSING_FIELDS,
  PLANNING_PAGE,
  SPRINT_STORIES,
  STORY_TEXT,
} from "../data/constants";

const formModule = "com/lifeos/projecttracker/projectview/model/SprintPlanningForm";
const loading: { promise?: Promise<typeof SprintPlanningForm> } = {};

/**
 * Loads the logic class once for the whole run.
 * @returns the class, or a rejection naming the module that did not load
 */
export const loadPlanningForm = (): Promise<typeof SprintPlanningForm> => {
  loading.promise ??= new Promise((resolve, reject) => {
    sap.ui.require(
      [formModule],
      (loaded: typeof SprintPlanningForm) => {
        resolve(loaded);
      },
      () => {
        reject(new Error(`${formModule} did not load`));
      },
    );
  });
  return loading.promise;
};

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
export const buildForm = async (
  overrides: Partial<PlanningSource> = {},
): Promise<SprintPlanningForm> =>
  new (await loadPlanningForm())(buildPlanningSource(overrides));

/**
 * Builds the three valid story rows, as fresh copies in typed order.
 * @returns the rows
 */
export const buildSprintStories = (): PlanningStoryRow[] =>
  SPRINT_STORIES.ROWS.map(row => ({ ...row }));

/**
 * Builds one valid row per story ID given, in that order.
 * @param storyIds the ID each row is typed with
 * @returns the rows
 */
export const buildRowsWithIds = (
  storyIds: readonly string[],
): PlanningStoryRow[] =>
  storyIds.map(storyId => ({
    storyId,
    fricewType: SPRINT_STORIES.ROWS[0].fricewType,
    description: STORY_TEXT.DESCRIPTION,
    shipsUi: false,
  }));

/**
 * Resolves a key against the fixture texts, filling {0} and {1} the way the
 * resource bundle does.
 * @param key the i18n key
 * @param args the placeholder values
 * @returns the text
 */
export const readFixtureText = (key: string, args: string[] = []): string => {
  const patterns: Record<string, string> = {
    planningRowMissing: MISSING_FIELDS.ROW_PATTERN,
    planningSprintMissing: MISSING_FIELDS.SPRINT_PATTERN,
  };
  const pattern = patterns[key] ?? MISSING_FIELDS.TEXTS[key] ?? "";
  return args.reduce(
    (text, arg, index) => text.replace(`{${index}}`, arg),
    pattern,
  );
};
