import { SPRINT } from "../../migration/data/financialPlannerSnapshot.js";
import { FORM_STATUS, FRM_KEY } from "../../../shared/data/workspaceHeader.js";
import { readActivityLog } from "../../../shared/support/readTracker.js";
import {
  seedInitiative,
  setChainStates,
} from "../../../shared/support/seedWorld.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import { WHOLE_CHAIN_COMPLETE } from "../data/chainStates.js";
import {
  ACCEPTED_FRICEW_TYPES,
  ADDED_STORY,
  BAD_TYPE_ROW,
  DUPLICATE_STORY_ROW,
  EXPECTED_CHAIN,
  EXPECTED_POSITION,
  EXPECTED_PRIOR_OPEN_WORK,
  EXPECTED_TWO_SPRINT_OPEN_WORK,
  EXPECTED_TWO_SPRINT_SUMMARY,
  FINAL_ORDER,
  FORM_ACTOR,
  NOT_STARTED,
  SPRINT_PLANNING_KIND,
  SPRINT_STATUS,
  STORIES_WITH_TRAILING_DUPLICATE,
  STORY_ON_COMPLETE_SPRINT,
  THIRD_SPRINT,
  THIRD_SPRINT_STORIES,
  WARNING_SEVERITY,
} from "../data/sprintPlanning.js";
import { PATHS } from "../data/writePayloads.js";
import { WORLD } from "../../../shared/data/world.js";
import { patchExpectingRejection } from "../support/odataHarness.js";
import {
  NEXT_SPRINT,
  NEXT_SPRINT_STORIES,
  ONE_STORY,
  SPRINT_PLANNING_KEY,
} from "../../../shared/data/sprintPlanning.js";
import {
  EXPECTED_GAPPED_POSITION,
  FRESH_UNTOUCHED_ROW,
  GAPPED_SPRINT,
  GAPPED_STORY,
  GOALLESS_SPRINTS,
  MISSING_BRANCH_SPRINTS,
  MISSING_SHIPS_UI_ROWS,
  PLANNING_WRITE_TABLES,
  REUSED_NAME_SPRINT,
  STORIES_REPEATING_AN_ID,
  UNCONVENTIONAL_BRANCH,
} from "../data/sprintPlanningForm.js";
import {
  activitiesWrittenBetween,
  changedTablesBetween,
  warningTextOf,
} from "../support/formEffects.js";
import { currentInitiativeOf } from "../support/headerSections.js";
import { readMilestoneIdOf } from "../support/readChain.js";
import { readWorkspaceHeader } from "../support/readWorkspaceHeader.js";
import { seedExtraStory } from "../support/seedExtraStory.js";
import {
  readChainStatusesOf,
  readPriorSprintOpenWork,
  readSprintsOf,
  readStoriesOfSprint,
  seedSprintPlanningWorld,
  type SprintPlanningWorld,
} from "../support/seedSprintPlanning.js";
import {
  addStory,
  addStoryExpectingRejection,
  planSprint,
  planSprintExpectingRejection,
} from "../support/sprintPlanningActions.js";
import { readStoreFootprint } from "../support/storeFootprint.js";
import { UNKNOWN_TARGET_ID } from "../data/workspaceHeaderForm.js";

describe("the sprint-planning dialog", () => {
  let world: SprintPlanningWorld;

  beforeAll(async () => {
    await trackerServer;
    await connectTrackerService();
  });

  beforeEach(async () => {
    world = await seedSprintPlanningWorld();
  });

  describe("planning a sprint", () => {
    /** The sprint must be born Active above every existing one with no git facts, or the header points at the wrong sprint. */
    it("creates one Active sprint at the next position with no merge commit or tag", async () => {
      const outcome = await planSprint(
        world.workspaceId,
        NEXT_SPRINT,
        NEXT_SPRINT_STORIES,
      );
      const planned = (await readSprintsOf(world.workspaceId)).filter(
        sprint => sprint.name === NEXT_SPRINT.name,
      );

      expect(planned).toHaveLength(1);
      expect(planned[0]).toMatchObject({
        goal: NEXT_SPRINT.goal,
        branch: NEXT_SPRINT.branch,
        status_code: SPRINT_STATUS.ACTIVE,
        position: EXPECTED_POSITION.NEXT_SPRINT,
        mergeCommit: null,
        tag: null,
      });
      expect(outcome.created).toMatchObject({
        ID: planned[0].ID,
        name: NEXT_SPRINT.name,
      });
    });

    /** Positions are the build order the next action walks, so each row must land at its index times ten with every column it was typed with. */
    it("creates one story per row beneath it, in entry order at 10, 20 and 30", async () => {
      await planSprint(world.workspaceId, NEXT_SPRINT, NEXT_SPRINT_STORIES);
      const planned = (await readSprintsOf(world.workspaceId)).find(
        sprint => sprint.name === NEXT_SPRINT.name,
      );
      const stories = await readStoriesOfSprint(planned?.ID ?? "");

      expect(stories.map(story => story.position)).toEqual(
        EXPECTED_POSITION.PLANNED_STORIES,
      );
      expect(
        stories.map(story => ({
          storyId: story.storyId,
          fricewType: story.fricewType_code,
          description: story.description,
          shipsUi: story.shipsUi,
        })),
      ).toEqual(NEXT_SPRINT_STORIES);
    });

    /** The log records one human act per write, so a three-story sprint is one entry by Sandro, not three. */
    it("logs exactly one sprint-planned entry as sandro", async () => {
      const logBefore = await readActivityLog(world.workspaceId);

      await planSprint(world.workspaceId, NEXT_SPRINT, NEXT_SPRINT_STORIES);
      const written = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );

      expect(written).toHaveLength(1);
      expect(written[0]).toMatchObject({
        kind_code: SPRINT_PLANNING_KIND.SPRINT_PLANNED,
        actor: FORM_ACTOR,
        createdBy: FORM_ACTOR,
      });
    });

    /** The timeline renders the log as the record, so the entry must name the workspace, the sprint created and every story it holds. */
    it("records the workspace, the planned sprint and its stories on the sprint-planned entry", async () => {
      const logBefore = await readActivityLog(world.workspaceId);

      const outcome = await planSprint(
        world.workspaceId,
        NEXT_SPRINT,
        NEXT_SPRINT_STORIES,
      );
      const [written] = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );

      expect(written.target).toBe(WORLD.WORKSPACE.slug);
      expect(JSON.parse(written.payload ?? "null")).toEqual({
        initiativeId: outcome.created.ID,
        stories: NEXT_SPRINT_STORIES.map(row => row.storyId),
      });
    });

    /** The dialog plans into the workspace it renders on and never edits what exists, so only new sprint, story, chain and log rows may appear. */
    it("writes only the new sprint, its stories, their chains and one log entry, leaving every existing sprint as it was", async () => {
      const sprintsBefore = await readSprintsOf(world.workspaceId);
      const liveStoriesBefore = await readStoriesOfSprint(world.activeSprintId);
      const footprintBefore = await readStoreFootprint();

      await planSprint(world.workspaceId, NEXT_SPRINT, NEXT_SPRINT_STORIES);
      const changed = changedTablesBetween(
        footprintBefore,
        await readStoreFootprint(),
      );
      const sprintsAfter = await readSprintsOf(world.workspaceId);

      expect(changed).toEqual(PLANNING_WRITE_TABLES.PLAN_SPRINT);
      expect(
        sprintsAfter.filter(sprint => sprint.name !== NEXT_SPRINT.name),
      ).toEqual(sprintsBefore);
      expect(await readStoriesOfSprint(world.activeSprintId)).toEqual(
        liveStoriesBefore,
      );
    });

    /** Ships UI is the declared input that decides whether the UI stages exist, so each row's chain must follow its own flag. */
    it("gives a UI-shipping story the long chain and the others the short one, every row Not Started", async () => {
      await planSprint(world.workspaceId, NEXT_SPRINT, NEXT_SPRINT_STORIES);
      const withUi = await readChainStatusesOf(
        await readMilestoneIdOf(
          world.workspaceId,
          NEXT_SPRINT_STORIES[1].storyId,
        ),
      );
      const withoutUi = await readChainStatusesOf(
        await readMilestoneIdOf(
          world.workspaceId,
          NEXT_SPRINT_STORIES[2].storyId,
        ),
      );

      expect({
        tasks: withUi.tasks.length,
        subtasks: withUi.subtasks.length,
      }).toEqual(EXPECTED_CHAIN.SHIPS_UI);
      expect({
        tasks: withoutUi.tasks.length,
        subtasks: withoutUi.subtasks.length,
      }).toEqual(EXPECTED_CHAIN.NO_UI);
      expect(
        new Set([
          ...withUi.tasks,
          ...withUi.subtasks,
          ...withoutUi.tasks,
          ...withoutUi.subtasks,
        ]),
      ).toEqual(new Set([NOT_STARTED]));
    });

    /** The header shows the Active sprint at the highest position, and two Active sprints is legal, so the old one must stay Active and untouched. */
    it("moves the header to the new sprint and leaves the prior sprint Active and unchanged", async () => {
      const priorBefore = (await readSprintsOf(world.workspaceId)).find(
        sprint => sprint.name === SPRINT.W1_S3,
      );

      await planSprint(world.workspaceId, NEXT_SPRINT, NEXT_SPRINT_STORIES);
      const header = currentInitiativeOf(
        await readWorkspaceHeader(world.workspaceId),
      );
      const priorAfter = (await readSprintsOf(world.workspaceId)).find(
        sprint => sprint.name === SPRINT.W1_S3,
      );

      expect(header).toMatchObject({
        name: NEXT_SPRINT.name,
        status: SPRINT_STATUS.ACTIVE,
      });
      expect(priorAfter).toEqual(priorBefore);
      expect(priorAfter?.status_code).toBe(SPRINT_STATUS.ACTIVE);
    });

    /** The next sprint goes above the workspace's highest position, not after a count of its sprints, or a gap points the header elsewhere. */
    it("places the sprint ten above the highest existing position, not by counting sprints", async () => {
      await seedInitiative(world.workspaceId, GAPPED_SPRINT);

      await planSprint(world.workspaceId, NEXT_SPRINT, ONE_STORY);
      const planned = (await readSprintsOf(world.workspaceId)).find(
        sprint => sprint.name === NEXT_SPRINT.name,
      );

      expect(planned?.position).toBe(EXPECTED_GAPPED_POSITION.NEXT_SPRINT);
    });

    /** Positions come from the order at save, so a row moved above the others must take the first position. */
    it("positions the stories by the order sent at save, not the order first typed", async () => {
      await planSprint(world.workspaceId, NEXT_SPRINT, FINAL_ORDER);
      const planned = (await readSprintsOf(world.workspaceId)).find(
        sprint => sprint.name === NEXT_SPRINT.name,
      );
      const stories = await readStoriesOfSprint(planned?.ID ?? "");

      expect(stories.map(story => story.storyId)).toEqual(
        FINAL_ORDER.map(row => row.storyId),
      );
      expect(stories.map(story => story.position)).toEqual(
        EXPECTED_POSITION.PLANNED_STORIES,
      );
    });

    /** The goal is optional, so a sprint planned without one must save with an empty goal rather than be refused. */
    it.each(GOALLESS_SPRINTS)(
      "plans a sprint whose goal is $label",
      async ({ facts }) => {
        await planSprint(world.workspaceId, facts, ONE_STORY);
        const planned = (await readSprintsOf(world.workspaceId)).find(
          sprint => sprint.name === NEXT_SPRINT.name,
        );

        expect(planned?.goal).toBeNull();
        expect(planned?.branch).toBe(NEXT_SPRINT.branch);
      },
    );

    /** The sprint/W{n}-S{n} pattern is the planner's convention, not a constraint this module owns, so any non-empty branch is stored as typed. */
    it("stores a branch outside the sprint naming convention as typed", async () => {
      await planSprint(
        world.workspaceId,
        { ...NEXT_SPRINT, branch: UNCONVENTIONAL_BRANCH },
        ONE_STORY,
      );
      const planned = (await readSprintsOf(world.workspaceId)).find(
        sprint => sprint.name === NEXT_SPRINT.name,
      );

      expect(planned?.branch).toBe(UNCONVENTIONAL_BRANCH);
    });
  });

  describe("planning two sprints at once", () => {
    /** Both plans read the same highest position; without a lock the later insert fails the unique position key as a raw 500. */
    it("accepts both and gives each its own position", async () => {
      const outcomes = await Promise.all([
        planSprint(world.workspaceId, NEXT_SPRINT, NEXT_SPRINT_STORIES),
        planSprint(world.workspaceId, THIRD_SPRINT, THIRD_SPRINT_STORIES),
      ]);

      const positions = new Set(
        outcomes.map(outcome => outcome.created.position),
      );
      expect(outcomes.map(outcome => outcome.status)).toEqual([
        FORM_STATUS.OK,
        FORM_STATUS.OK,
      ]);
      expect(positions.size).toBe(2);
    });
  });

  describe("planning while the prior sprint has open work", () => {
    /** The on-open notice must name the open sprint and story before Sandro types, so he plans knowing what is still running. */
    it("lists the live sprint's open story on the project view before anything is planned", async () => {
      expect(await readPriorSprintOpenWork(world.workspaceId)).toEqual(
        EXPECTED_PRIOR_OPEN_WORK,
      );
    });

    /** Open work never blocks a plan, but the save must warn and say the header moved, naming what the on-open notice named. */
    it("saves and warns once, naming the open sprint, its open story and the new current sprint", async () => {
      const notice = (await readPriorSprintOpenWork(world.workspaceId)) ?? [];

      const outcome = await planSprint(
        world.workspaceId,
        NEXT_SPRINT,
        ONE_STORY,
      );
      const warned = warningTextOf(outcome.warnings);

      expect(outcome.warnings.map(warning => warning.code)).toEqual([
        SPRINT_PLANNING_KEY.PRIOR_INITIATIVE_OPEN,
      ]);
      expect(outcome.warnings.map(warning => warning.numericSeverity)).toEqual([
        WARNING_SEVERITY,
      ]);
      expect(notice.length).toBeGreaterThan(0);
      for (const item of notice) {
        expect(warned).toContain(item.initiativeName);
        expect(warned).toContain(item.storyRef);
      }
      expect(warned).toContain(NEXT_SPRINT.name);
    });

    /** The dialog has no completion path, so planning past open work must leave the prior sprint's stories and chain exactly as they were. */
    it("leaves the prior sprint's stories and their chain untouched", async () => {
      const storiesBefore = await readStoriesOfSprint(world.activeSprintId);
      const chainBefore = await readChainStatusesOf(world.backlogMilestoneId);

      await planSprint(world.workspaceId, NEXT_SPRINT, ONE_STORY);

      expect(await readStoriesOfSprint(world.activeSprintId)).toEqual(
        storiesBefore,
      );
      expect(await readChainStatusesOf(world.backlogMilestoneId)).toEqual(
        chainBefore,
      );
    });

    /** A notice or warning that fires with no open work would teach Sandro to ignore both. */
    it("shows no notice and saves without the warning once every open stage is closed", async () => {
      await setChainStates(world.backlogMilestoneId, WHOLE_CHAIN_COMPLETE);

      const notice = await readPriorSprintOpenWork(world.workspaceId);
      const outcome = await planSprint(
        world.workspaceId,
        NEXT_SPRINT,
        ONE_STORY,
      );

      expect(notice).toEqual([]);
      expect(outcome.warnings.map(warning => warning.code)).not.toContain(
        SPRINT_PLANNING_KEY.PRIOR_INITIATIVE_OPEN,
      );
    });

    /** Only Active sprints' open work is prior work, so a stage left open on a Complete sprint must stay out of the notice and the warning. */
    it("leaves an open story on a Complete sprint out of the notice and the warning", async () => {
      await seedExtraStory(world.completeSprintId, STORY_ON_COMPLETE_SPRINT);

      const notice = await readPriorSprintOpenWork(world.workspaceId);
      const outcome = await planSprint(
        world.workspaceId,
        NEXT_SPRINT,
        ONE_STORY,
      );

      expect(notice).toEqual(EXPECTED_PRIOR_OPEN_WORK);
      expect(warningTextOf(outcome.warnings)).not.toContain(SPRINT.W1_S1);
      expect(warningTextOf(outcome.warnings)).not.toContain(
        STORY_ON_COMPLETE_SPRINT.storyId,
      );
    });

    /** With two Active sprints the warning must group each sprint's open stories under it, in build order, or Sandro cannot tell which sprint holds what. */
    it("groups the open stories of two Active sprints by sprint, in position order", async () => {
      await planSprint(world.workspaceId, NEXT_SPRINT, NEXT_SPRINT_STORIES);

      const notice = await readPriorSprintOpenWork(world.workspaceId);
      const outcome = await planSprint(
        world.workspaceId,
        THIRD_SPRINT,
        THIRD_SPRINT_STORIES,
      );

      expect(notice).toEqual(EXPECTED_TWO_SPRINT_OPEN_WORK);
      expect(warningTextOf(outcome.warnings)).toContain(
        EXPECTED_TWO_SPRINT_SUMMARY,
      );
    });
  });

  describe("refusing a sprint plan", () => {
    /** A sprint planned into no workspace would be an orphan row, so the target must be refused as not found before anything is written. */
    it("refuses a plan into a workspace that does not exist, writing nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await planSprintExpectingRejection(
        UNKNOWN_TARGET_ID,
        NEXT_SPRINT,
        ONE_STORY,
      );

      expect(rejected.status).toBe(FORM_STATUS.NOT_FOUND);
      expect(rejected.code).toBe(FRM_KEY.WORKSPACE_NOT_FOUND);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** A sprint with no stories would become the header's current sprint while giving the next action nothing to pick. */
    it("refuses a plan with no story rows and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await planSprintExpectingRejection(
        world.workspaceId,
        NEXT_SPRINT,
        [],
      );

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.NO_STORIES);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** The empty-plan check runs before any write, so it must answer even when the sprint insert would itself have been refused. */
    it("refuses an empty plan for having no stories before judging its name", async () => {
      const rejected = await planSprintExpectingRejection(
        world.workspaceId,
        REUSED_NAME_SPRINT,
        [],
      );

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.NO_STORIES);
    });

    /** Story IDs are how verbs address stories across the whole workspace, so one already on another sprint must be refused with the verb's own key. */
    it("refuses a story ID that lives on another sprint, creating no sprint and no story", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await planSprintExpectingRejection(
        world.workspaceId,
        NEXT_SPRINT,
        [DUPLICATE_STORY_ROW],
      );

      expect(rejected.status).toBe(FORM_STATUS.CONFLICT);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.STORY_DUPLICATE);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** A story ID typed twice in one plan is as ambiguous an address as one already stored. */
    it("refuses two rows sharing a story ID within the same plan", async () => {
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

    /** A plan is atomic, so one bad row must leave no sprint, no earlier story, no chain and no record of the attempt. */
    it("commits nothing at all when only the last of three rows is refused", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await planSprintExpectingRejection(
        world.workspaceId,
        NEXT_SPRINT,
        STORIES_WITH_TRAILING_DUPLICATE,
      );
      const planned = (await readSprintsOf(world.workspaceId)).filter(
        sprint => sprint.name === NEXT_SPRINT.name,
      );

      expect(rejected.status).toBe(FORM_STATUS.CONFLICT);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.STORY_DUPLICATE);
      expect(planned).toEqual([]);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** The type is checked by the shared handler against the code list, so a caller sees a key naming the six values, not a driver or enum error. */
    it("refuses a story type outside the code list, naming the six it accepts, and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await planSprintExpectingRejection(
        world.workspaceId,
        NEXT_SPRINT,
        [BAD_TYPE_ROW],
      );

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.NOT_IN_CODE_LIST);
      for (const accepted of ACCEPTED_FRICEW_TYPES)
        expect(rejected.message).toContain(accepted);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** Two failures on one row are still the caller's fault; a 500 would tell the dialog the server broke and hide both fields. */
    it("refuses a fresh row failing two rules at once as a 400, not a 500, and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await planSprintExpectingRejection(
        world.workspaceId,
        NEXT_SPRINT,
        [FRESH_UNTOUCHED_ROW],
      );

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** A sprint name is unique in its workspace and the shared handler owns that rule, so the dialog must surface the verb's key. */
    it("refuses a sprint name the workspace already holds and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await planSprintExpectingRejection(
        world.workspaceId,
        REUSED_NAME_SPRINT,
        ONE_STORY,
      );

      expect(rejected.status).toBe(FORM_STATUS.CONFLICT);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.INITIATIVE_DUPLICATE);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** A missing branch is a field annotation, so it surfaces as CAP's own key with no form key minted for it. */
    it.each(MISSING_BRANCH_SPRINTS)(
      "refuses a branch $label as mandatory and writes nothing",
      async ({ facts }) => {
        const footprintBefore = await readStoreFootprint();

        const rejected = await planSprintExpectingRejection(
          world.workspaceId,
          facts,
          ONE_STORY,
        );

        expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
        expect(rejected.code).toBe(SPRINT_PLANNING_KEY.MANDATORY);
        expect(await readStoreFootprint()).toEqual(footprintBefore);
      },
    );
  });

  describe("adding a story to a live sprint", () => {
    /** Add Story extends a running sprint by one story with its full chain, placed after the sprint's last story. */
    it("creates one story on the chosen sprint at the next position, with the short chain all Not Started", async () => {
      const outcome = await addStory(world.activeSprintId, ADDED_STORY);
      const stories = await readStoriesOfSprint(world.activeSprintId);
      const added = stories.find(
        story => story.storyId === ADDED_STORY.storyId,
      );
      const chain = await readChainStatusesOf(added?.ID ?? "");

      expect(added).toMatchObject({
        fricewType_code: ADDED_STORY.fricewType,
        description: ADDED_STORY.description,
        shipsUi: ADDED_STORY.shipsUi,
        position: EXPECTED_POSITION.ADDED_STORY,
      });
      expect(outcome.created).toMatchObject({
        ID: added?.ID,
        storyId: ADDED_STORY.storyId,
      });
      expect({
        tasks: chain.tasks.length,
        subtasks: chain.subtasks.length,
      }).toEqual(EXPECTED_CHAIN.NO_UI);
      expect(new Set([...chain.tasks, ...chain.subtasks])).toEqual(
        new Set([NOT_STARTED]),
      );
    });

    /** One human act is one log entry, and adding a story must never create a sprint or touch the existing ones. */
    it("logs exactly one story-added entry as sandro and creates no sprint", async () => {
      const logBefore = await readActivityLog(world.workspaceId);
      const sprintsBefore = await readSprintsOf(world.workspaceId);
      const footprintBefore = await readStoreFootprint();

      await addStory(world.activeSprintId, ADDED_STORY);
      const written = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );
      const changed = changedTablesBetween(
        footprintBefore,
        await readStoreFootprint(),
      );

      expect(written).toHaveLength(1);
      expect(written[0]).toMatchObject({
        kind_code: SPRINT_PLANNING_KIND.STORY_ADDED,
        actor: FORM_ACTOR,
        createdBy: FORM_ACTOR,
      });
      expect(changed).toEqual(PLANNING_WRITE_TABLES.ADD_STORY);
      expect(await readSprintsOf(world.workspaceId)).toEqual(sprintsBefore);
    });

    /** The timeline renders the log as the record, so the entry must address the story by workspace and ID and point at the story it created. */
    it("records the story reference, its sprint and the created story on the story-added entry", async () => {
      const logBefore = await readActivityLog(world.workspaceId);

      const outcome = await addStory(world.activeSprintId, ADDED_STORY);
      const [written] = activitiesWrittenBetween(
        logBefore,
        await readActivityLog(world.workspaceId),
      );

      expect(written.target).toBe(
        `${WORLD.WORKSPACE.slug}/${ADDED_STORY.storyId}`,
      );
      expect(JSON.parse(written.payload ?? "null")).toEqual({
        initiativeId: world.activeSprintId,
        milestoneId: outcome.created.ID,
      });
    });

    /** The added story goes after the sprint's highest position, not after a count of its stories. */
    it("places the story ten above the sprint's highest story position, not by counting stories", async () => {
      await seedExtraStory(world.activeSprintId, GAPPED_STORY);

      await addStory(world.activeSprintId, ADDED_STORY);
      const added = (await readStoriesOfSprint(world.activeSprintId)).find(
        story => story.storyId === ADDED_STORY.storyId,
      );

      expect(added?.position).toBe(EXPECTED_GAPPED_POSITION.ADDED_STORY);
    });
  });

  describe("refusing an added story", () => {
    /** A Complete sprint is not offered and must be refused if submitted, naming the live sprint that would be accepted. */
    it("leaves a Complete sprint out of the live sprints and refuses a story submitted to it, writing nothing", async () => {
      const header = await readWorkspaceHeader(world.workspaceId);
      const activeNames = header.initiatives
        .filter(sprint => sprint.status_code === SPRINT_STATUS.ACTIVE)
        .map(sprint => sprint.name);
      const footprintBefore = await readStoreFootprint();

      const rejected = await addStoryExpectingRejection(
        world.completeSprintId,
        ADDED_STORY,
      );

      expect(activeNames).not.toContain(SPRINT.W1_S1);
      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.INITIATIVE_NOT_ACTIVE);
      expect(rejected.message).toContain(SPRINT.W1_S3);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** A story added to a sprint that does not exist must be refused as not found, before any status guard judges a row that is not there. */
    it("refuses a story added to a sprint that does not exist, writing nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await addStoryExpectingRejection(
        UNKNOWN_TARGET_ID,
        ADDED_STORY,
      );

      expect(rejected.status).toBe(FORM_STATUS.NOT_FOUND);
      expect(rejected.code).toBe(FRM_KEY.INITIATIVE_NOT_FOUND);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** The workspace-wide story ID rule binds Add Story too, through the same shared handler and key. */
    it("refuses a story ID the workspace already holds and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await addStoryExpectingRejection(
        world.activeSprintId,
        DUPLICATE_STORY_ROW,
      );

      expect(rejected.status).toBe(FORM_STATUS.CONFLICT);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.STORY_DUPLICATE);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** The code-list check sits in the shared story handler, so Add Story cannot slip a bad type past it. */
    it("refuses a story type outside the code list and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await addStoryExpectingRejection(
        world.activeSprintId,
        BAD_TYPE_ROW,
      );

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.NOT_IN_CODE_LIST);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** A patch carrying only the type has no story identity, and the code-list check must still refuse it or the store keeps a seventh type. */
    it("refuses patching a stored story onto a type outside the code list and writes nothing", async () => {
      const footprintBefore = await readStoreFootprint();

      const rejected = await patchExpectingRejection(
        `${PATHS.MILESTONES}(${world.backlogMilestoneId})`,
        {
          fricewType_code: BAD_TYPE_ROW.fricewType,
        },
      );

      expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
      expect(rejected.code).toBe(SPRINT_PLANNING_KEY.NOT_IN_CODE_LIST);
      expect(await readStoreFootprint()).toEqual(footprintBefore);
    });

    /** Ships UI has no default, so an unanswered one must be refused rather than silently shortening the chain. */
    it.each(MISSING_SHIPS_UI_ROWS)(
      "refuses a story whose Ships UI is $label as mandatory",
      async ({ row }) => {
        const footprintBefore = await readStoreFootprint();

        const rejected = await addStoryExpectingRejection(
          world.activeSprintId,
          row,
        );

        expect(rejected.status).toBe(FORM_STATUS.BAD_REQUEST);
        expect(rejected.code).toBe(SPRINT_PLANNING_KEY.MANDATORY);
        expect(await readStoreFootprint()).toEqual(footprintBefore);
      },
    );
  });
});
