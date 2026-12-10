import type cds from "@sap/cds";

import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import { seedInitiative } from "../../../shared/support/seedWorld.js";
import { NEXT_SPRINT, ONE_STORY, SPRINT_PLANNING_KEY } from "../../../shared/data/sprintPlanning.js";
import { DUPLICATE_STORY_ROW } from "../data/sprintPlanning.js";
import {
  EXPECTED_GAPPED_POSITION,
  GAPPED_SPRINT,
  MISSING_SHIPS_UI_ROWS,
} from "../data/sprintPlanningForm.js";
import {
  PLAN_WITH_LIVE_STORY_ID,
  SPRINT_WRITE_PATH,
  UNANSWERED_SHIPS_UI_PLANS,
} from "../data/sprintPlanningSharedCheck.js";
import {
  readSprintsOf,
  seedSprintPlanningWorld,
  type SprintPlanningWorld,
} from "../support/seedSprintPlanning.js";
import {
  planSprintExpectingRejection,
  planSprintThroughVerb,
} from "../support/sprintPlanningActions.js";
import { readStoreFootprint } from "../support/storeFootprint.js";
import { expectFailure, expectSuccess } from "../support/verbHarness.js";

describe("the checks both sprint-planning callers share", () => {
  let service: cds.Service;
  let world: SprintPlanningWorld;

  beforeAll(async () => {
    await trackerServer;
    service = await connectTrackerService();
  });

  beforeEach(async () => {
    world = await seedSprintPlanningWorld();
  });

  describe("a story whose Ships UI is unanswered", () => {
    /** Ships UI decides whether ux-test and smoke materialise; the form must not plan a story the annotation would leave undecided. */
    it.each(MISSING_SHIPS_UI_ROWS)(
      `is refused as missing through ${SPRINT_WRITE_PATH.ACTION} when $label, writing nothing`,
      async ({ row }) => {
        const before = await readStoreFootprint();

        const rejection = await planSprintExpectingRejection(
          world.workspaceId,
          NEXT_SPRINT,
          row,
        );

        expect(rejection.status).toBe(400);
        expect(rejection.code).toBe(SPRINT_PLANNING_KEY.MANDATORY);
        expect(await readStoreFootprint()).toEqual(before);
      },
    );

    /** The verb runs without its schema here, so only the shared constraint stands between it and an undecided story. */
    it.each(UNANSWERED_SHIPS_UI_PLANS)(
      `is refused as missing through ${SPRINT_WRITE_PATH.VERB} when $label, writing nothing`,
      async ({ stories }) => {
        const before = await readStoreFootprint();

        const failure = expectFailure(
          await planSprintThroughVerb(service, NEXT_SPRINT, stories),
        );

        expect(failure.status).toBe(400);
        expect(failure.code).toBe(SPRINT_PLANNING_KEY.MANDATORY);
        expect(await readStoreFootprint()).toEqual(before);
      },
    );
  });

  describe("a story identifier already live in the workspace", () => {
    /** A second carrier of a live identifier makes every story reference ambiguous; the form must hit the same refusal the verb does. */
    it(`is refused as a duplicate through ${SPRINT_WRITE_PATH.ACTION}, leaving no sprint behind`, async () => {
      const before = await readStoreFootprint();

      const rejection = await planSprintExpectingRejection(
        world.workspaceId,
        NEXT_SPRINT,
        DUPLICATE_STORY_ROW,
      );

      expect(rejection.status).toBe(409);
      expect(rejection.code).toBe(SPRINT_PLANNING_KEY.STORY_DUPLICATE);
      expect(await readStoreFootprint()).toEqual(before);
    });

    /** The agent path must keep answering the same key the form does, or the two callers drift apart on one rule. */
    it(`is refused as a duplicate through ${SPRINT_WRITE_PATH.VERB}, leaving the earlier rows unwritten`, async () => {
      const before = await readStoreFootprint();

      const failure = expectFailure(
        await planSprintThroughVerb(service, NEXT_SPRINT, PLAN_WITH_LIVE_STORY_ID),
      );

      expect(failure.status).toBe(409);
      expect(failure.code).toBe(SPRINT_PLANNING_KEY.STORY_DUPLICATE);
      expect(await readStoreFootprint()).toEqual(before);
    });
  });

  describe("the next sprint's position behind a gap", () => {
    /** The verb works out its own position apart from the action; counting sprints puts an agent-planned sprint below the gap. */
    it(`lands ten above the highest existing position through ${SPRINT_WRITE_PATH.VERB}, not by counting sprints`, async () => {
      await seedInitiative(world.workspaceId, GAPPED_SPRINT);

      expectSuccess(await planSprintThroughVerb(service, NEXT_SPRINT, ONE_STORY));
      const planned = (await readSprintsOf(world.workspaceId)).find(
        sprint => sprint.name === NEXT_SPRINT.name,
      );

      expect(planned?.position).toBe(EXPECTED_GAPPED_POSITION.NEXT_SPRINT);
    });
  });
});
