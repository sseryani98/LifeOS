import { LogDefectVerb } from "../../../../mcp/verbs/logDefect.js";
import { RecordDecisionVerb } from "../../../../mcp/verbs/recordDecision.js";
import {
  ACTORS,
  STORY_REFERENCE,
  WORLD,
} from "../../../shared/data/world.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import {
  CRITICAL_DEFECT_INPUT,
  LATER_DECISION_INPUT,
  TIED_ACTIVITIES,
} from "../data/workspaceRegisters.js";
import {
  seedDayOneWorld,
  type DayOneWorld,
} from "../support/seedDayOneWorld.js";
import { buildVerbContext, expectSuccess } from "../support/verbHarness.js";
import {
  readPageRegisterIds,
  readVerbRegisterIds,
} from "../support/verbRegisterParity.js";
import { seedTiedActivities } from "../support/workspaceRegisters.js";

describe("the project_view verb's registers, ordered by the page's rank columns", () => {
  let world: DayOneWorld;
  let agent: ReturnType<typeof buildVerbContext>;

  beforeAll(async () => {
    await trackerServer;
    agent = buildVerbContext(await connectTrackerService(), ACTORS.IMPLEMENTER);
    world = await seedDayOneWorld();
    expectSuccess(
      await new LogDefectVerb().run(agent, {
        story: STORY_REFERENCE,
        ...CRITICAL_DEFECT_INPUT,
      }),
    );
    expectSuccess(
      await new RecordDecisionVerb().run(agent, {
        target: WORLD.WORKSPACE.slug,
        ...LATER_DECISION_INPUT,
      }),
    );
    await seedTiedActivities(world.workspaceId, TIED_ACTIVITIES);
  });

  /** One rank source for both readers; if they disagree, the agent and Sandro see a different top Defect. */
  it("answers the Defects in exactly the order the page's table reads them", async () => {
    const page = await readPageRegisterIds(world.workspaceId);
    const verb = await readVerbRegisterIds(agent);

    expect(verb.defects).toHaveLength(page.defects.length);
    expect(verb.defects).toEqual(page.defects);
  });

  /** The same-day checkpoint decisions are where two orderings split first. */
  it("answers the Decisions in exactly the order the page's table reads them", async () => {
    const page = await readPageRegisterIds(world.workspaceId);
    const verb = await readVerbRegisterIds(agent);

    expect(verb.decisions).toEqual(page.decisions);
  });

  /** The verb caps the timeline, so its rows must be the page's newest rows in the page's order, ties included. */
  it("answers the newest Activities in exactly the order the page's table reads them", async () => {
    const page = await readPageRegisterIds(world.workspaceId);
    const verb = await readVerbRegisterIds(agent);

    expect(verb.activities.length).toBeGreaterThan(0);
    expect(verb.activities).toEqual(
      page.activities.slice(0, verb.activities.length),
    );
  });
});
