import { SprintPlanningValidator } from "../../../../srv/modules/tracker/sprintPlanningValidator.js";
import { SPRINT_PLANNING_KEY } from "../../../shared/data/sprintPlanning.js";
import { FORM_STATUS, INITIATIVE_STATUS } from "../../../shared/data/workspaceHeader.js";
import { ACTIVE_SPRINT_NAMES } from "../data/sprintPlanningEntries.js";
import {
  buildPlanningRequestDouble,
  refusalKeysOf,
} from "../support/sprintPlanningValidatorModule.js";

describe("the sprint-planning dialog's own input rules", () => {
  describe("the sprint Add Story targets", () => {
    /** A live sprint is exactly what Add Story exists to extend, so it must be accepted. */
    it("accepts an Active sprint", () => {
      const validator = new SprintPlanningValidator();
      const double = buildPlanningRequestDouble({});

      validator.validateAddStoryTarget(double.request, INITIATIVE_STATUS.ACTIVE, ACTIVE_SPRINT_NAMES);

      expect(double.refusals).toEqual([]);
    });

    /** A Complete sprint records what shipped; a story added to it would rewrite a closed sprint's scope. */
    it("refuses a Complete sprint as not active", () => {
      const validator = new SprintPlanningValidator();
      const double = buildPlanningRequestDouble({});

      validator.validateAddStoryTarget(double.request, INITIATIVE_STATUS.COMPLETE, ACTIVE_SPRINT_NAMES);

      expect(refusalKeysOf(double.refusals)).toEqual([
        { status: FORM_STATUS.BAD_REQUEST, key: SPRINT_PLANNING_KEY.INITIATIVE_NOT_ACTIVE },
      ]);
    });

    /** A refusal that does not say which sprints would be accepted leaves the caller guessing at the fix. */
    it("names every Active sprint it would accept when it refuses a Complete one", () => {
      const validator = new SprintPlanningValidator();
      const double = buildPlanningRequestDouble({});

      validator.validateAddStoryTarget(double.request, INITIATIVE_STATUS.COMPLETE, ACTIVE_SPRINT_NAMES);
      const named = JSON.stringify(double.refusals.map(refusal => refusal.args));

      for (const name of ACTIVE_SPRINT_NAMES) expect(named).toContain(name);
    });
  });
});
