import { SprintPlanningValidator } from "../../../../srv/modules/tracker/sprintPlanningValidator.js";
import { SPRINT_PLANNING_KEY } from "../../../shared/data/sprintPlanning.js";
import { FORM_STATUS } from "../../../shared/data/workspaceHeader.js";
import {
  EMPTY_STORY_LISTS,
  NON_EMPTY_STORY_LISTS,
} from "../data/sprintPlanningEntries.js";
import {
  buildPlanningRequestDouble,
  refusalKeysOf,
} from "../support/sprintPlanningValidatorModule.js";

describe("the story rows of a planned sprint", () => {
  /** A sprint with stories is the only plan worth writing, so one row or many must pass untouched. */
  it.each(NON_EMPTY_STORY_LISTS)("accepts a plan carrying $label", ({ stories }) => {
    const validator = new SprintPlanningValidator();
    const double = buildPlanningRequestDouble({ stories });

    validator.validateSprintStories(double.request, stories);

    expect(double.refusals).toEqual([]);
  });

  /** An empty sprint would take the highest position and become the header's current sprint with nothing to build. */
  it.each(EMPTY_STORY_LISTS)("refuses a plan carrying $label as having no stories", ({ stories }) => {
    const validator = new SprintPlanningValidator();
    const double = buildPlanningRequestDouble({ stories });

    validator.validateSprintStories(double.request, stories);

    expect(refusalKeysOf(double.refusals)).toEqual([
      { status: FORM_STATUS.BAD_REQUEST, key: SPRINT_PLANNING_KEY.NO_STORIES },
    ]);
  });
});
