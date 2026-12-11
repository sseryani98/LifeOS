// Plan Sprint takes its stories as one list on the Workspace: an absent list,
// a list naming one story twice, and the order rows arrive in.
import { FORM_STATUS } from "../../../shared/data/workspaceHeader.js";
import {
  NEXT_SPRINT,
  SPRINT_PLANNING_KEY,
} from "../../../shared/data/sprintPlanning.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import { EXPECTED_POSITION, FINAL_ORDER } from "../data/sprintPlanning.js";
import { STORIES_REPEATING_AN_ID } from "../data/sprintPlanningForm.js";
import {
  ABSENT_STORY_LISTS,
  NO_STORIES_MESSAGE,
} from "../data/sprintPlanningStories.js";
import {
  readSprintsOf,
  readStoriesOfSprint,
  seedSprintPlanningWorld,
  type SprintPlanningWorld,
} from "../support/seedSprintPlanning.js";
import {
  planSprint,
  planSprintExpectingRejection,
} from "../support/sprintPlanningActions.js";
import { readStoreFootprint } from "../support/storeFootprint.js";

describe("the story list Plan Sprint takes", () => {
  let world: SprintPlanningWorld;

  beforeAll(async () => {
    await trackerServer;
    await connectTrackerService();
  });

  beforeEach(async () => {
    world = await seedSprintPlanningWorld();
  });

  /** A caller that drops the list is planning an empty sprint, so it must meet the same refusal and its words before anything is written. */
  it.each(ABSENT_STORY_LISTS)(
    "refuses a plan whose story list is $label as having no stories, writing nothing",
    async ({ stories }) => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await planSprintExpectingRejection(
        world.workspaceId,
        NEXT_SPRINT,
        stories,
      );

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.NO_STORIES);
      expect(rejected.message).toBe(NO_STORIES_MESSAGE);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    },
  );

  /** The dialog's live duplicate check is only an aid, so two rows naming one story ID must still be refused by the server, atomically. */
  it("refuses two rows sharing a story ID within the same plan, writing nothing", async () => {
    const footprintBefore = await readStoreFootprint();

    const rejected = await planSprintExpectingRejection(
      world.workspaceId,
      NEXT_SPRINT,
      STORIES_REPEATING_AN_ID,
    );

    expect(rejected.status).toBe(FORM_STATUS.CONFLICT);
    expect(rejected.code).toBe(SPRINT_PLANNING_KEY.STORY_DUPLICATE);
    expect(await readStoreFootprint()).toEqual(footprintBefore);
  });

  /** Rows reordered in the dialog are sent in their final order, and positions are the build order the next action walks. */
  it("positions the stories by the order sent at save, not the order first typed", async () => {
    await planSprint(world.workspaceId, NEXT_SPRINT, FINAL_ORDER);
    const planned = (await readSprintsOf(world.workspaceId)).find(
      sprint => sprint.name === NEXT_SPRINT.name,
    );
    const stories = await readStoriesOfSprint(planned?.ID ?? "");

    expect(
      stories.map(story => ({
        storyId: story.storyId,
        position: story.position,
      })),
    ).toEqual(
      FINAL_ORDER.map((row, index) => ({
        storyId: row.storyId,
        position: EXPECTED_POSITION.PLANNED_STORIES[index],
      })),
    );
  });
});
