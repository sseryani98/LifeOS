import type cds from "@sap/cds";

import {
  NEXT_SPRINT,
  NEXT_SPRINT_STORIES,
} from "../../../shared/data/sprintPlanning.js";
import { STORY_REFERENCE } from "../../../shared/data/world.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import { FULL_CHAIN_SCRIPT } from "../data/chainScripts.js";
import { BUILD_REOPEN_REASON, STAGE } from "../data/chainStates.js";
import {
  BUILD_RUN_SCRIPT,
  CHAIN_CODE,
  PLANNED_BACKEND_STORY,
} from "../data/chainView.js";
import {
  chainStageOf,
  chainStoryOf,
  newestStoryReferenceOf,
  readChainView,
  readStoredChain,
} from "../support/chainViewHarness.js";
import {
  chainRowStatusesOf,
  completeEveryChainRow,
  otherStageStatusesOf,
  reopenStageThroughVerb,
  stageCompletionTimesOf,
  subtaskStatesOf,
  toWholeSecond,
} from "../support/chainView.js";
import { driveChainScript } from "../support/driveChain.js";
import {
  seedDayOneWorld,
  type DayOneWorld,
} from "../support/seedDayOneWorld.js";
import { planSprintThroughVerb } from "../support/sprintPlanningActions.js";
import { expectSuccess } from "../support/verbHarness.js";
import { activityOfKind } from "../support/workspaceRegisters.js";

describe("the methodology chain on the project view", () => {
  let service: cds.Service;
  let world: DayOneWorld;

  beforeAll(async () => {
    await trackerServer;
    service = await connectTrackerService();
  });

  beforeEach(async () => {
    world = await seedDayOneWorld();
  });

  /** Only a literal null takes the newest-story fallback. */
  it("answers a null next-action story once every chain row is Complete, the newest story still carrying its whole chain", async () => {
    await completeEveryChainRow(service, STORY_REFERENCE);

    const view = await readChainView(world.workspaceId);
    const newest = chainStoryOf(view, newestStoryReferenceOf(view));

    expect(view.nextActionStory).toBeNull();
    expect(newestStoryReferenceOf(view)).toBe(STORY_REFERENCE);
    expect(newest.tasks).toHaveLength(8);
    expect(chainRowStatusesOf(newest)).toEqual([CHAIN_CODE.COMPLETE]);
  });

  /** Recommended never blocks: the story is Done, that stage Not Started. */
  it("derives Done for a planned story whose only open stage is the Recommended one", async () => {
    expectSuccess(
      await planSprintThroughVerb(service, NEXT_SPRINT, NEXT_SPRINT_STORIES),
    );
    await driveChainScript(service, PLANNED_BACKEND_STORY, FULL_CHAIN_SCRIPT);

    const view = await readChainView(world.workspaceId);
    const stored = await readStoredChain(world.workspaceId);
    const story = chainStoryOf(view, PLANNED_BACKEND_STORY);
    const documentation = chainStageOf(story, STAGE.DOCUMENTATION);

    expect(chainStoryOf(stored, PLANNED_BACKEND_STORY).status).toBe(
      CHAIN_CODE.DONE,
    );
    expect(story.tasks).toHaveLength(8);
    expect(documentation).toMatchObject({
      status_code: CHAIN_CODE.NOT_STARTED,
      kind_code: CHAIN_CODE.RECOMMENDED,
    });
    expect(otherStageStatusesOf(story, STAGE.DOCUMENTATION)).toEqual([
      CHAIN_CODE.COMPLETE,
    ]);
  });

  /** A reopen discards the completion, so the old completedAt must be gone. */
  it("reads a reopened stage In Progress from the reopen time, its completedAt cleared and its steps untouched", async () => {
    await driveChainScript(service, STORY_REFERENCE, BUILD_RUN_SCRIPT);
    const before = chainStageOf(
      chainStoryOf(await readChainView(world.workspaceId), STORY_REFERENCE),
      STAGE.BUILD,
    );

    await reopenStageThroughVerb(
      service,
      STORY_REFERENCE,
      STAGE.BUILD,
      BUILD_REOPEN_REASON,
    );
    const view = await readChainView(world.workspaceId);
    const story = chainStoryOf(view, STORY_REFERENCE);
    const after = chainStageOf(story, STAGE.BUILD);
    const reopened = activityOfKind(view.activities, CHAIN_CODE.REOPENED_KIND);

    expect(before.status_code).toBe(CHAIN_CODE.COMPLETE);
    expect(before.completedAt).not.toBeNull();
    expect(after).toMatchObject({
      status_code: CHAIN_CODE.IN_PROGRESS,
      startedAt: toWholeSecond(reopened.occurredAt),
      completedAt: null,
    });
    expect(stageCompletionTimesOf(story)).not.toContain(before.completedAt);
    expect(after.subtasks).toHaveLength(6);
    expect(subtaskStatesOf(after.subtasks)).toEqual(
      subtaskStatesOf(before.subtasks),
    );
  });
});
