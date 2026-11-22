import { HealthEngine } from "../../../../srv/modules/tracker/healthEngine.js";
import {
  DAY_MS,
  DEFECT_STATUS,
  HEALTH,
  HEALTH_SIGNAL,
  REASON_TARGET_KIND,
  SEVERITY,
} from "../../../shared/data/workspaceHeader.js";
import {
  ACTIVITY_AGE_DAYS,
  ACTIVITY_ELSEWHERE_WORLD,
  DEFECT_ID,
  DEFECT_TITLE,
  EVERY_SIGNAL_WORLD,
  HEALTH_NOW,
  LIVE_FAILING_RUN_WORLD,
  MIXED_SEVERITY_WORLD,
  OUT_OF_ORDER_ACTIVITY_WORLD,
  OVERFLOWING_SUMMARY_WORLD,
  STORY_REFERENCE_OF,
  RUN_FIGURES,
  SPRINT,
  STAGE_CODE,
  STORY,
  TASK_ID,
  TASK_STATUS,
  buildAlphaChain,
  buildHealthFacts,
  buildRerunWorld,
  buildRun,
  buildSprintDefect,
  buildStageActivity,
  buildStoryDefect,
} from "../data/healthFacts.js";
import {
  reasonDetailsOf,
  reasonKeysOf,
  trapStatusReads,
} from "../support/healthEngineModule.js";

describe("the defect bands", () => {
  /** The worst severity has to read as the worst band, or a Critical defect hides behind a NeedsAttention badge. */
  it("bands a story Struggling on an Open Critical defect", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.CRITICAL,
          DEFECT_TITLE.SPLIT_CATEGORY,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.milestoneBands).toEqual({
      [STORY.ALPHA.ID]: HEALTH.STRUGGLING,
      [STORY.BETA.ID]: HEALTH.HEALTHY,
      [STORY.GAMMA.ID]: HEALTH.HEALTHY,
    });
  });

  /** High sits with Critical, not with Medium; drawing the line one step lower under-reports a High. */
  it("bands a story Struggling on an Open High defect", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.HIGH,
          DEFECT_TITLE.SPLIT_CATEGORY,
        ),
      ],
    });

    expect(
      HealthEngine.evaluate(facts, HEALTH_NOW).milestoneBands[STORY.ALPHA.ID],
    ).toBe(HEALTH.STRUGGLING);
  });

  /** Medium and Low are worth a look but not an alarm, so both stop at NeedsAttention. */
  it("bands a story NeedsAttention on an Open Medium or Low defect", () => {
    const medium = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.MEDIUM,
          DEFECT_TITLE.SPLIT_CATEGORY,
        ),
      ],
    });
    const low = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.LOW,
          DEFECT_TITLE.SPLIT_CATEGORY,
        ),
      ],
    });

    expect(
      HealthEngine.evaluate(medium, HEALTH_NOW).milestoneBands[STORY.ALPHA.ID],
    ).toBe(HEALTH.NEEDS_ATTENTION);
    expect(
      HealthEngine.evaluate(low, HEALTH_NOW).milestoneBands[STORY.ALPHA.ID],
    ).toBe(HEALTH.NEEDS_ATTENTION);
  });

  /** A fixed defect is history, not a signal; counting it would leave every finished sprint red forever. */
  it("ignores a Closed defect however severe, leaving the reasons empty", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.CRITICAL,
          DEFECT_TITLE.SPLIT_CATEGORY,
          DEFECT_STATUS.CLOSED,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.band).toBe(HEALTH.HEALTHY);
    expect(result.milestoneBands[STORY.ALPHA.ID]).toBe(HEALTH.HEALTHY);
    expect(result.reasons).toEqual([]);
  });

  /** A sprint-level defect belongs to the sprint; pinning it on a story would blame work that is fine. */
  it("signals a sprint-linked defect on the sprint and on none of its stories", () => {
    const facts = buildHealthFacts({
      defects: [
        buildSprintDefect(
          DEFECT_ID.FIRST,
          SPRINT.EARLY.ID,
          SEVERITY.MEDIUM,
          DEFECT_TITLE.FILTER_DEFAULT,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.initiativeBands[SPRINT.EARLY.ID]).toBe(
      HEALTH.NEEDS_ATTENTION,
    );
    expect(result.milestoneBands[STORY.ALPHA.ID]).toBe(HEALTH.HEALTHY);
    expect(result.milestoneBands[STORY.BETA.ID]).toBe(HEALTH.HEALTHY);
    expect(reasonKeysOf(result)).toEqual([
      {
        depth: 0,
        signal: HEALTH_SIGNAL.CHILD_BAND,
        band: HEALTH.NEEDS_ATTENTION,
        targetKind: REASON_TARGET_KIND.INITIATIVE,
        target: SPRINT.EARLY.name,
      },
      {
        depth: 1,
        signal: HEALTH_SIGNAL.OPEN_DEFECT,
        band: HEALTH.NEEDS_ATTENTION,
        targetKind: REASON_TARGET_KIND.INITIATIVE,
        target: SPRINT.EARLY.name,
      },
    ]);
  });

  /** Every node gets a band and no adverse signal means Healthy, never null, so the page always has a badge to draw. */
  it("answers Healthy with no reasons for every node of a quiet workspace", () => {
    const result = HealthEngine.evaluate(buildHealthFacts(), HEALTH_NOW);

    expect(result).toEqual({
      band: HEALTH.HEALTHY,
      reasons: [],
      initiativeBands: {
        [SPRINT.EARLY.ID]: HEALTH.HEALTHY,
        [SPRINT.LATE.ID]: HEALTH.HEALTHY,
      },
      milestoneBands: {
        [STORY.ALPHA.ID]: HEALTH.HEALTHY,
        [STORY.BETA.ID]: HEALTH.HEALTHY,
        [STORY.GAMMA.ID]: HEALTH.HEALTHY,
      },
      summary: null,
    });
  });
});

describe("the gate signal", () => {
  /** A failing run on work still open means the story is broken now, which is the strongest signal there is. */
  it("bands a story Struggling on a live run with failures, naming the gate", () => {
    const result = HealthEngine.evaluate(LIVE_FAILING_RUN_WORLD, HEALTH_NOW);

    expect(result.band).toBe(HEALTH.STRUGGLING);
    expect(reasonKeysOf(result)).toEqual([
      {
        depth: 0,
        signal: HEALTH_SIGNAL.CHILD_BAND,
        band: HEALTH.STRUGGLING,
        targetKind: REASON_TARGET_KIND.INITIATIVE,
        target: SPRINT.EARLY.name,
      },
      {
        depth: 1,
        signal: HEALTH_SIGNAL.CHILD_BAND,
        band: HEALTH.STRUGGLING,
        targetKind: REASON_TARGET_KIND.MILESTONE,
        target: STORY_REFERENCE_OF.ALPHA,
      },
      {
        depth: 2,
        signal: HEALTH_SIGNAL.GATE_FAILED,
        band: HEALTH.STRUGGLING,
        targetKind: REASON_TARGET_KIND.MILESTONE,
        target: STORY_REFERENCE_OF.ALPHA,
      },
    ]);
  });

  /** A run is history once its story's blocking work is done; a Recommended step left open must not revive it. */
  it("ignores a failing run on a story whose only open stage is Recommended", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.COMPLETE,
        TASK_STATUS.COMPLETE,
        TASK_STATUS.NOT_STARTED,
      ),
      testRuns: [buildRun(TASK_ID.ALPHA_BUILD, RUN_FIGURES.FAILING)],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.milestoneBands[STORY.ALPHA.ID]).toBe(HEALTH.HEALTHY);
    expect(result.reasons).toEqual([]);
  });

  /** A materialised Conditional stage blocks like a Required one, so while it is open the run is still live, even off a closed stage. */
  it("keeps a run live while a materialised Conditional stage is open", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.COMPLETE,
        TASK_STATUS.NOT_STARTED,
        TASK_STATUS.NOT_STARTED,
      ),
      testRuns: [buildRun(TASK_ID.ALPHA_BUILD, RUN_FIGURES.FAILING)],
    });

    expect(
      HealthEngine.evaluate(facts, HEALTH_NOW).milestoneBands[STORY.ALPHA.ID],
    ).toBe(HEALTH.STRUGGLING);
  });

  /** A run linked to no stage cannot be placed on a story, so it never reaches health, failures or not. */
  it("ignores a failing run linked to no stage", () => {
    const facts = buildHealthFacts({
      testRuns: [buildRun(null, RUN_FIGURES.FAILING)],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.band).toBe(HEALTH.HEALTHY);
    expect(result.reasons).toEqual([]);
  });

  /** This module holds no coverage threshold, so poor coverage with nothing failing must not move the band. */
  it("ignores coverage on a live run with no failures", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.COMPLETE,
        TASK_STATUS.NOT_STARTED,
        TASK_STATUS.NOT_STARTED,
      ),
      testRuns: [buildRun(TASK_ID.ALPHA_BUILD, RUN_FIGURES.POOR_COVERAGE)],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.band).toBe(HEALTH.HEALTHY);
    expect(result.reasons).toEqual([]);
  });

  /** Only the most recent run speaks for the gate; an older failure a re-run fixed must not keep the story Struggling. */
  it("reads a story Healthy once a newer run passes over an older failure", () => {
    const facts = buildRerunWorld(RUN_FIGURES.PASSING, RUN_FIGURES.FAILING);

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.milestoneBands[STORY.ALPHA.ID]).toBe(HEALTH.HEALTHY);
    expect(result.reasons).toEqual([]);
  });

  /** A fresh failure behind an older passing run is the gate breaking now; reading the old run would hide it. */
  it("reads a story Struggling when the newest run fails over an older pass", () => {
    const facts = buildRerunWorld(RUN_FIGURES.FAILING, RUN_FIGURES.PASSING);

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.milestoneBands[STORY.ALPHA.ID]).toBe(HEALTH.STRUGGLING);
    expect(reasonKeysOf(result).map(key => key.signal)).toContain(
      HEALTH_SIGNAL.GATE_FAILED,
    );
  });
});

describe("the summary", () => {
  /** The header shows this line alone; a failing gate that left it without a clause would show a band with no cause. */
  it("states a failing gate on the story it sits on", () => {
    expect(HealthEngine.evaluate(LIVE_FAILING_RUN_WORLD, HEALTH_NOW).summary).toBe(
      `a failing gate run on ${STORY_REFERENCE_OF.ALPHA}`,
    );
  });

  /** A stalled stage has to be named in the line, or the header says NeedsAttention without saying where to look. */
  it("states a stalled stage by its code on the story it sits on", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.NOT_STARTED,
        TASK_STATUS.NOT_STARTED,
      ),
      activities: [
        buildStageActivity(
          STORY.ALPHA.storyId,
          STAGE_CODE.BUILD,
          ACTIVITY_AGE_DAYS.STALLED,
        ),
      ],
    });

    expect(HealthEngine.evaluate(facts, HEALTH_NOW).summary).toBe(
      `${STAGE_CODE.BUILD} stalled on ${STORY_REFERENCE_OF.ALPHA}`,
    );
  });

  /** One defect reads in the singular; the plural wording would print "1 open defects" in the header. */
  it("states a single open defect in the singular", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.MEDIUM,
          DEFECT_TITLE.FILTER_DEFAULT,
        ),
      ],
    });

    expect(HealthEngine.evaluate(facts, HEALTH_NOW).summary).toBe(
      `1 open defect on ${STORY_REFERENCE_OF.ALPHA} (1 ${SEVERITY.MEDIUM})`,
    );
  });

  /** The line lands in a 200-character element, so an overlong one is cut with an ellipsis and keeps its head. */
  it("cuts a line longer than the element holds to 200 characters ending in an ellipsis", () => {
    const summary = HealthEngine.evaluate(OVERFLOWING_SUMMARY_WORLD, HEALTH_NOW)
      .summary as string;

    expect(summary).toHaveLength(200);
    expect(summary.endsWith("…")).toBe(true);
    expect(summary.startsWith(`1 open defect on ${SPRINT.LATE.name}`)).toBe(
      true,
    );
  });

  /** Clauses for different nodes are joined into one line, so the header names every node that set the band. */
  it("joins the clauses of every setting node with a semicolon", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.MEDIUM,
          DEFECT_TITLE.FILTER_DEFAULT,
        ),
        buildStoryDefect(
          DEFECT_ID.SECOND,
          STORY.BETA.ID,
          SEVERITY.LOW,
          DEFECT_TITLE.HEADER_TITLE,
        ),
      ],
    });

    expect(HealthEngine.evaluate(facts, HEALTH_NOW).summary).toBe(
      `1 open defect on ${STORY_REFERENCE_OF.BETA} (1 ${SEVERITY.LOW}); ` +
        `1 open defect on ${STORY_REFERENCE_OF.ALPHA} (1 ${SEVERITY.MEDIUM})`,
    );
  });

  /** A Healthy workspace has nothing to explain, and null is what lets the header hide the line. */
  it("is null for a quiet workspace", () => {
    expect(HealthEngine.evaluate(buildHealthFacts(), HEALTH_NOW).summary).toBeNull();
  });
});

describe("the stall signal", () => {
  /** Work started and then left alone past a week is the drift health exists to surface, and the reason must say how long. */
  it("bands a story NeedsAttention when its running stage has been quiet for eight days", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.NOT_STARTED,
        TASK_STATUS.NOT_STARTED,
      ),
      activities: [
        buildStageActivity(
          STORY.ALPHA.storyId,
          STAGE_CODE.BUILD,
          ACTIVITY_AGE_DAYS.STALLED,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.band).toBe(HEALTH.NEEDS_ATTENTION);
    expect(reasonKeysOf(result)).toEqual([
      {
        depth: 0,
        signal: HEALTH_SIGNAL.CHILD_BAND,
        band: HEALTH.NEEDS_ATTENTION,
        targetKind: REASON_TARGET_KIND.INITIATIVE,
        target: SPRINT.EARLY.name,
      },
      {
        depth: 1,
        signal: HEALTH_SIGNAL.CHILD_BAND,
        band: HEALTH.NEEDS_ATTENTION,
        targetKind: REASON_TARGET_KIND.MILESTONE,
        target: STORY_REFERENCE_OF.ALPHA,
      },
      {
        depth: 2,
        signal: HEALTH_SIGNAL.STALLED,
        band: HEALTH.NEEDS_ATTENTION,
        targetKind: REASON_TARGET_KIND.MILESTONE,
        target: STORY_REFERENCE_OF.ALPHA,
      },
    ]);
    const [stallDetail, ...others] = reasonDetailsOf(
      result,
      HEALTH_SIGNAL.STALLED,
    );
    expect(others).toEqual([]);
    expect(stallDetail).toContain(STAGE_CODE.BUILD);
    expect(stallDetail).toMatch(/\b8\b/);
    expect(stallDetail).toMatch(/\b7\b/);
  });

  /** The threshold is seven days; flagging a stage inside its first week would nag about work that is merely in hand. */
  it("does not flag a running stage quiet for just under seven days", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.NOT_STARTED,
        TASK_STATUS.NOT_STARTED,
      ),
      activities: [
        buildStageActivity(
          STORY.ALPHA.storyId,
          STAGE_CODE.BUILD,
          ACTIVITY_AGE_DAYS.JUST_UNDER_THRESHOLD,
        ),
      ],
    });

    expect(HealthEngine.evaluate(facts, HEALTH_NOW).band).toBe(HEALTH.HEALTHY);
  });

  /** A stage stalls only when its quiet is older than seven days, so one quiet for exactly seven is still in hand. */
  it("does not flag a running stage quiet for exactly seven days", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.NOT_STARTED,
        TASK_STATUS.NOT_STARTED,
      ),
      activities: [
        buildStageActivity(
          STORY.ALPHA.storyId,
          STAGE_CODE.BUILD,
          ACTIVITY_AGE_DAYS.AT_THRESHOLD,
        ),
      ],
    });

    expect(HealthEngine.evaluate(facts, HEALTH_NOW).band).toBe(HEALTH.HEALTHY);
  });

  /** Quiet is measured from the latest event, whatever order the rows arrive in, or old history stalls live work. */
  it("measures quiet from the most recent activity against the stage", () => {
    const result = HealthEngine.evaluate(
      OUT_OF_ORDER_ACTIVITY_WORLD,
      HEALTH_NOW,
    );

    expect(result.band).toBe(HEALTH.HEALTHY);
    expect(result.reasons).toEqual([]);
  });

  /** Only an event against the stage itself proves it moved; another stage's or story's activity says nothing about it. */
  it("does not let activity elsewhere keep a quiet stage from stalling", () => {
    expect(
      HealthEngine.evaluate(ACTIVITY_ELSEWHERE_WORLD, HEALTH_NOW)
        .milestoneBands[STORY.ALPHA.ID],
    ).toBe(HEALTH.NEEDS_ATTENTION);
  });

  /** Stalling is a property of running work; a stage not yet started or already closed cannot be stalled however old its events. */
  it("never flags a stage that is Not Started or Complete", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.COMPLETE,
        TASK_STATUS.NOT_STARTED,
        TASK_STATUS.NOT_STARTED,
      ),
      activities: [
        buildStageActivity(
          STORY.ALPHA.storyId,
          STAGE_CODE.BUILD,
          ACTIVITY_AGE_DAYS.LONG_STALLED,
        ),
        buildStageActivity(
          STORY.BETA.storyId,
          STAGE_CODE.BUILD,
          ACTIVITY_AGE_DAYS.LONG_STALLED,
        ),
      ],
    });

    expect(HealthEngine.evaluate(facts, HEALTH_NOW).band).toBe(HEALTH.HEALTHY);
  });

  /** Recommended never blocks, so a Recommended step left running for weeks must not degrade the story. */
  it("never flags a running Recommended stage", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.COMPLETE,
        TASK_STATUS.COMPLETE,
        TASK_STATUS.IN_PROGRESS,
      ),
      activities: [
        buildStageActivity(
          STORY.ALPHA.storyId,
          STAGE_CODE.DOCUMENTATION,
          ACTIVITY_AGE_DAYS.LONG_STALLED,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.band).toBe(HEALTH.HEALTHY);
    expect(result.reasons).toEqual([]);
  });

  /** A materialised Conditional stage blocks, so it stalls exactly as a Required one does. */
  it("flags a running Conditional stage left quiet past the threshold", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.COMPLETE,
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.NOT_STARTED,
      ),
      activities: [
        buildStageActivity(
          STORY.ALPHA.storyId,
          STAGE_CODE.UX_TEST,
          ACTIVITY_AGE_DAYS.LONG_STALLED,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.milestoneBands[STORY.ALPHA.ID]).toBe(HEALTH.NEEDS_ATTENTION);
    expect(reasonDetailsOf(result, HEALTH_SIGNAL.STALLED)).toEqual([
      expect.stringContaining(STAGE_CODE.UX_TEST),
    ]);
  });

  /** Health is a function of the caller's clock, so the same rows judged later can stall with nothing written in between. */
  it("judges the same rows differently as the injected clock moves past the threshold", () => {
    const facts = buildHealthFacts({
      tasks: buildAlphaChain(
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.NOT_STARTED,
        TASK_STATUS.NOT_STARTED,
      ),
      activities: [
        buildStageActivity(
          STORY.ALPHA.storyId,
          STAGE_CODE.BUILD,
          ACTIVITY_AGE_DAYS.STALLED,
        ),
      ],
    });
    const sixDaysEarlier = new Date(HEALTH_NOW.getTime() - 6 * DAY_MS);

    expect(HealthEngine.evaluate(facts, sixDaysEarlier).band).toBe(
      HEALTH.HEALTHY,
    );
    expect(HealthEngine.evaluate(facts, HEALTH_NOW).band).toBe(
      HEALTH.NEEDS_ATTENTION,
    );
  });
});

describe("the roll-up", () => {
  /** Worst child wins, and a parent lists only what set its band, so a lesser sibling never crowds the walk. */
  it("raises the sprint and workspace to the worst story and lists only that story", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.CRITICAL,
          DEFECT_TITLE.DOUBLE_COUNT,
        ),
        buildStoryDefect(
          DEFECT_ID.SECOND,
          STORY.BETA.ID,
          SEVERITY.MEDIUM,
          DEFECT_TITLE.FILTER_DEFAULT,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.band).toBe(HEALTH.STRUGGLING);
    expect(result.initiativeBands[SPRINT.EARLY.ID]).toBe(HEALTH.STRUGGLING);
    expect(result.milestoneBands[STORY.BETA.ID]).toBe(HEALTH.NEEDS_ATTENTION);
    expect(reasonKeysOf(result)).toEqual([
      {
        depth: 0,
        signal: HEALTH_SIGNAL.CHILD_BAND,
        band: HEALTH.STRUGGLING,
        targetKind: REASON_TARGET_KIND.INITIATIVE,
        target: SPRINT.EARLY.name,
      },
      {
        depth: 1,
        signal: HEALTH_SIGNAL.CHILD_BAND,
        band: HEALTH.STRUGGLING,
        targetKind: REASON_TARGET_KIND.MILESTONE,
        target: STORY_REFERENCE_OF.ALPHA,
      },
      {
        depth: 2,
        signal: HEALTH_SIGNAL.OPEN_DEFECT,
        band: HEALTH.STRUGGLING,
        targetKind: REASON_TARGET_KIND.MILESTONE,
        target: STORY_REFERENCE_OF.ALPHA,
      },
    ]);
    expect(reasonDetailsOf(result, HEALTH_SIGNAL.OPEN_DEFECT)).toEqual([
      expect.stringContaining(DEFECT_TITLE.DOUBLE_COUNT),
    ]);
  });

  /** A child worse than the parent's own signal sets the band, and the parent's milder signal drops out of the walk. */
  it("lets a Struggling story outrank its sprint's own NeedsAttention defect", () => {
    const facts = buildHealthFacts({
      defects: [
        buildSprintDefect(
          DEFECT_ID.FIRST,
          SPRINT.EARLY.ID,
          SEVERITY.MEDIUM,
          DEFECT_TITLE.FILTER_DEFAULT,
        ),
        buildStoryDefect(
          DEFECT_ID.SECOND,
          STORY.ALPHA.ID,
          SEVERITY.CRITICAL,
          DEFECT_TITLE.DOUBLE_COUNT,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.initiativeBands[SPRINT.EARLY.ID]).toBe(HEALTH.STRUGGLING);
    expect(reasonDetailsOf(result, HEALTH_SIGNAL.OPEN_DEFECT)).toEqual([
      expect.stringContaining(DEFECT_TITLE.DOUBLE_COUNT),
    ]);
    expect(reasonKeysOf(result).map(key => key.band)).toEqual([
      HEALTH.STRUGGLING,
      HEALTH.STRUGGLING,
      HEALTH.STRUGGLING,
    ]);
  });

  /** A parent's own worse signal sets its band, and a milder child is not what set it, so the child is not listed. */
  it("lets a sprint's own Struggling defect outrank a NeedsAttention story", () => {
    const facts = buildHealthFacts({
      defects: [
        buildSprintDefect(
          DEFECT_ID.FIRST,
          SPRINT.EARLY.ID,
          SEVERITY.HIGH,
          DEFECT_TITLE.FILTER_DEFAULT,
        ),
        buildStoryDefect(
          DEFECT_ID.SECOND,
          STORY.BETA.ID,
          SEVERITY.LOW,
          DEFECT_TITLE.HEADER_TITLE,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.initiativeBands[SPRINT.EARLY.ID]).toBe(HEALTH.STRUGGLING);
    expect(reasonKeysOf(result)).toEqual([
      {
        depth: 0,
        signal: HEALTH_SIGNAL.CHILD_BAND,
        band: HEALTH.STRUGGLING,
        targetKind: REASON_TARGET_KIND.INITIATIVE,
        target: SPRINT.EARLY.name,
      },
      {
        depth: 1,
        signal: HEALTH_SIGNAL.OPEN_DEFECT,
        band: HEALTH.STRUGGLING,
        targetKind: REASON_TARGET_KIND.INITIATIVE,
        target: SPRINT.EARLY.name,
      },
    ]);
  });

  /** A Healthy sprint did not set the workspace's band, so the walk never names it. */
  it("leaves a Healthy sprint out of the workspace's walk", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.GAMMA.ID,
          SEVERITY.LOW,
          DEFECT_TITLE.HEADER_TITLE,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(result.band).toBe(HEALTH.NEEDS_ATTENTION);
    expect(result.initiativeBands).toEqual({
      [SPRINT.EARLY.ID]: HEALTH.HEALTHY,
      [SPRINT.LATE.ID]: HEALTH.NEEDS_ATTENTION,
    });
    expect(reasonKeysOf(result).map(key => key.target)).toEqual([
      SPRINT.LATE.name,
      STORY_REFERENCE_OF.GAMMA,
      STORY_REFERENCE_OF.GAMMA,
    ]);
  });
});

describe("the reason walk order", () => {
  /** The newest sprint is the one being worked, so equal-band sprints list by position descending, each followed by its subtree. */
  it("walks equal-band sprints latest position first, each with its own lines beneath it", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.CRITICAL,
          DEFECT_TITLE.SPLIT_CATEGORY,
        ),
        buildStoryDefect(
          DEFECT_ID.SECOND,
          STORY.GAMMA.ID,
          SEVERITY.CRITICAL,
          DEFECT_TITLE.DOUBLE_COUNT,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(reasonKeysOf(result).map(key => [key.depth, key.target])).toEqual([
      [0, SPRINT.LATE.name],
      [1, STORY_REFERENCE_OF.GAMMA],
      [2, STORY_REFERENCE_OF.GAMMA],
      [0, SPRINT.EARLY.name],
      [1, STORY_REFERENCE_OF.ALPHA],
      [2, STORY_REFERENCE_OF.ALPHA],
    ]);
  });

  /** Stories within a sprint list by story identifier, not by load or key order, so the walk reads the same every time. */
  it("walks equal-band stories by story identifier", () => {
    const facts = buildHealthFacts({
      defects: [
        buildStoryDefect(
          DEFECT_ID.FIRST,
          STORY.ALPHA.ID,
          SEVERITY.HIGH,
          DEFECT_TITLE.SPLIT_CATEGORY,
        ),
        buildStoryDefect(
          DEFECT_ID.SECOND,
          STORY.BETA.ID,
          SEVERITY.HIGH,
          DEFECT_TITLE.DOUBLE_COUNT,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(reasonKeysOf(result).map(key => [key.depth, key.target])).toEqual([
      [0, SPRINT.EARLY.name],
      [1, STORY_REFERENCE_OF.BETA],
      [2, STORY_REFERENCE_OF.BETA],
      [1, STORY_REFERENCE_OF.ALPHA],
      [2, STORY_REFERENCE_OF.ALPHA],
    ]);
  });

  /** One line per Open defect, worst severity first and then by identifier, so the most serious row is read first. */
  it("lists a node's Struggling defects Critical first, then by identifier", () => {
    const result = HealthEngine.evaluate(MIXED_SEVERITY_WORLD, HEALTH_NOW);

    expect(reasonDetailsOf(result, HEALTH_SIGNAL.OPEN_DEFECT)).toEqual([
      expect.stringContaining(DEFECT_TITLE.DOUBLE_COUNT),
      expect.stringContaining(DEFECT_TITLE.SPLIT_CATEGORY),
      expect.stringContaining(DEFECT_TITLE.HEADER_TITLE),
    ]);
  });

  /** At NeedsAttention the same order holds: Medium ahead of Low whatever the identifiers say. */
  it("lists a node's NeedsAttention defects Medium before Low", () => {
    const facts = buildHealthFacts({
      defects: [
        buildSprintDefect(
          DEFECT_ID.FIRST,
          SPRINT.EARLY.ID,
          SEVERITY.LOW,
          DEFECT_TITLE.HEADER_TITLE,
        ),
        buildSprintDefect(
          DEFECT_ID.SECOND,
          SPRINT.EARLY.ID,
          SEVERITY.MEDIUM,
          DEFECT_TITLE.FILTER_DEFAULT,
        ),
      ],
    });

    const result = HealthEngine.evaluate(facts, HEALTH_NOW);

    expect(reasonDetailsOf(result, HEALTH_SIGNAL.OPEN_DEFECT)).toEqual([
      expect.stringContaining(DEFECT_TITLE.FILTER_DEFAULT),
      expect.stringContaining(DEFECT_TITLE.HEADER_TITLE),
    ]);
  });
});

describe("what the engine reads", () => {
  /** A story's or sprint's status is itself derived; health read from it would answer differently for the same rows. */
  it("computes every band without reading a sprint's or a story's status", () => {
    const trapped = {
      ...EVERY_SIGNAL_WORLD,
      initiatives: EVERY_SIGNAL_WORLD.initiatives.map(row =>
        trapStatusReads(row),
      ),
      milestones: EVERY_SIGNAL_WORLD.milestones.map(row =>
        trapStatusReads(row),
      ),
    };

    const result = HealthEngine.evaluate(trapped, HEALTH_NOW);

    expect(result.milestoneBands[STORY.ALPHA.ID]).toBe(HEALTH.STRUGGLING);
    expect(result.band).toBe(HEALTH.STRUGGLING);
  });
});
