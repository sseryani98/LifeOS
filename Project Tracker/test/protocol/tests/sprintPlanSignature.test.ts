import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import type cds from "@sap/cds";

import {
  DUPLICATE_STORY_ROW,
  EXPECTED_POSITION,
  SPRINT_STATUS,
} from "../../integration/tracker/data/sprintPlanning.js";
import {
  NEXT_SPRINT,
  NEXT_SPRINT_STORIES,
  SPRINT_PLANNING_KEY,
} from "../../shared/data/sprintPlanning.js";
import { activitiesWrittenBetween } from "../../integration/tracker/support/formEffects.js";
import {
  readSprintsOf,
  readStoriesOfSprint,
  seedSprintPlanningWorld,
  type SprintPlanningWorld,
} from "../../integration/tracker/support/seedSprintPlanning.js";
import { ACTORS } from "../../shared/data/world.js";
import { readActivityLog } from "../../shared/support/readTracker.js";
import { seedSecondWorkspace } from "../../shared/support/seedWorld.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../shared/support/trackerHarness.js";
import {
  AMENDED_INPUT,
  EXPECTED_PLAN_EVENT,
  EXPECTED_PLANNED_STORIES,
  PLAN_SPRINT_TOOL,
  PLANNING_WORKSPACE,
  SCOPING_PLAN,
} from "../data/sprintPlanSignature.js";
import { connectInMemoryClient, readToolEnvelope } from "../support/mcpHarness.js";
import {
  buildPlanSprintArguments,
  readPlannedStoryChains,
  readSchemaItemType,
  readSchemaRequired,
} from "../support/sprintPlanCall.js";

describe("plan_sprint's amended signature over the transport", () => {
  let service: cds.Service;
  let client: Client;
  let world: SprintPlanningWorld;

  beforeAll(async () => {
    await trackerServer;
    service = await connectTrackerService();
    client = await connectInMemoryClient(service, ACTORS.IMPLEMENTER);
  });

  beforeEach(async () => {
    world = await seedSprintPlanningWorld();
  });

  afterAll(async () => {
    await client.close();
  });

  /** A client builds its call from the advertised schema; an input the schema drops is one no agent can send. */
  it("advertises the workspace and each story's Ships UI as required inputs", async () => {
    const listed = await client.listTools();
    const tool = listed.tools.find(candidate => candidate.name === PLAN_SPRINT_TOOL);

    expect(readSchemaRequired(tool)).toContain(AMENDED_INPUT.WORKSPACE);
    expect(readSchemaRequired(tool, AMENDED_INPUT.STORIES)).toContain(AMENDED_INPUT.SHIPS_UI);
    expect(readSchemaItemType(tool, AMENDED_INPUT.STORIES, AMENDED_INPUT.SHIPS_UI)).toBe(
      AMENDED_INPUT.SHIPS_UI_TYPE,
    );
  });

  /** A new sprint must sit after the last one, or the board's order and "current sprint" both come out wrong. */
  it("plans one Active sprint at the workspace maximum plus ten", async () => {
    const before = await readSprintsOf(world.workspaceId);

    const result = await client.callTool({
      name: PLAN_SPRINT_TOOL,
      arguments: buildPlanSprintArguments(
        PLANNING_WORKSPACE.MIGRATED,
        NEXT_SPRINT,
        NEXT_SPRINT_STORIES,
      ),
    });
    const envelope = readToolEnvelope(result);
    const after = await readSprintsOf(world.workspaceId);
    const created = after.filter(sprint => !before.some(prior => prior.ID === sprint.ID));

    expect(result.isError).toBeUndefined();
    expect(created).toHaveLength(1);
    expect(created[0].ID).toBe(envelope.initiativeId);
    expect(created[0].name).toBe(NEXT_SPRINT.name);
    expect(created[0].status_code).toBe(SPRINT_STATUS.ACTIVE);
    expect(created[0].position).toBe(EXPECTED_POSITION.NEXT_SPRINT);
  });

  /** Entry order is build order, and Ships UI alone decides whether the two UI stages exist on a story. */
  it("places the stories by entry order and sizes each chain by its Ships UI", async () => {
    const result = await client.callTool({
      name: PLAN_SPRINT_TOOL,
      arguments: buildPlanSprintArguments(
        PLANNING_WORKSPACE.MIGRATED,
        NEXT_SPRINT,
        NEXT_SPRINT_STORIES,
      ),
    });
    const initiativeId = readToolEnvelope(result).initiativeId as string;

    expect(await readPlannedStoryChains(initiativeId)).toEqual(EXPECTED_PLANNED_STORIES);
  });

  /** The log reads one planning act as one event; one per story would read as four separate decisions. */
  it("records the whole plan as a single sprint-planned event", async () => {
    const before = await readActivityLog(world.workspaceId);

    await client.callTool({
      name: PLAN_SPRINT_TOOL,
      arguments: buildPlanSprintArguments(
        PLANNING_WORKSPACE.MIGRATED,
        NEXT_SPRINT,
        NEXT_SPRINT_STORIES,
      ),
    });
    const written = activitiesWrittenBetween(before, await readActivityLog(world.workspaceId));

    expect(written).toHaveLength(1);
    expect(written[0]).toMatchObject(EXPECTED_PLAN_EVENT);
  });

  /** An implicit scope fails by writing to the wrong place; the named workspace is what the duplicate check reads. */
  it("checks story uniqueness in the workspace the call names", async () => {
    const otherWorkspaceId = await seedSecondWorkspace();

    const accepted = await client.callTool({
      name: PLAN_SPRINT_TOOL,
      arguments: buildPlanSprintArguments(PLANNING_WORKSPACE.EMPTY, NEXT_SPRINT, SCOPING_PLAN),
    });
    const refused = readToolEnvelope(
      await client.callTool({
        name: PLAN_SPRINT_TOOL,
        arguments: buildPlanSprintArguments(PLANNING_WORKSPACE.MIGRATED, NEXT_SPRINT, SCOPING_PLAN),
      }),
    );
    const [otherSprint] = await readSprintsOf(otherWorkspaceId);

    expect(accepted.isError).toBeUndefined();
    expect((await readStoriesOfSprint(otherSprint.ID)).map(story => story.storyId)).toEqual([
      DUPLICATE_STORY_ROW.storyId,
    ]);
    expect(refused.status).toBe(409);
    expect(refused.code).toBe(SPRINT_PLANNING_KEY.STORY_DUPLICATE);
  });
});
