import type cds from "@sap/cds";

import { DEFECT_INPUT, STORY_REFERENCE } from "../../../shared/data/world.js";
import {
  HEALTH,
  INITIATIVE_STATUS,
} from "../../../shared/data/workspaceHeader.js";
import {
  connectTrackerService,
  trackerServer,
} from "../../../shared/support/trackerHarness.js";
import {
  GATE_FORM_ANCHOR,
  GATE_FORM_FIELDS,
  HEADER_ENTITY,
  HEADER_STATUS_VALUE,
  HEALTH_REASONS_TEXT,
  STRUGGLING_REASON_TARGETS,
} from "../data/headerCriticality.js";
import { CRITICALITY } from "../data/projectViewMacros.js";
import { ANNOTATION_TERM } from "../data/registerTables.js";
import {
  FAILING_RUN_METRICS,
  PASSING_RUN_METRICS,
} from "../data/workspaceHealth.js";
import { logStoryDefect, recordBareRun } from "../support/arrangeHealthSignals.js";
import {
  readGateStatus,
  readHeaderStatuses,
  readHealthReasonsText,
  reasonLinesOf,
} from "../support/headerCriticalityReads.js";
import {
  dataPointCriticalityOf,
  fieldGroupHolding,
  propertyTermOf,
} from "../support/headerRegisterAnnotations.js";
import {
  seedDayOneWorld,
  seedHierarchyOnlyWorld,
  type DayOneWorld,
} from "../support/seedDayOneWorld.js";

describe("the header's statuses, reasons and gate, rendered from annotations", () => {
  let service: cds.Service;

  beforeAll(async () => {
    await trackerServer;
    service = await connectTrackerService();
  });

  describe("on the day the migration lands", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
    });

    /** The header's band and sprint status colour only through their DataPoints, so a missing criticality renders both grey. */
    it("colours NeedsAttention health Warning and the Active sprint Information, from one context read", async () => {
      const statuses = await readHeaderStatuses(world.workspaceId);

      expect(statuses).toEqual({
        health: HEALTH.NEEDS_ATTENTION,
        healthCriticality: CRITICALITY.WARNING,
        initiativeStatus: INITIATIVE_STATUS.ACTIVE,
        initiativeStatusCriticality: CRITICALITY.INFORMATION,
      });
    });

    /** A criticality column a user could pick would show a bare number beside the status it colours. */
    it("hides both header criticality columns", () => {
      const healthPath = dataPointCriticalityOf(
        HEADER_ENTITY,
        HEADER_STATUS_VALUE.HEALTH,
      );
      const initiativePath = dataPointCriticalityOf(
        HEADER_ENTITY,
        HEADER_STATUS_VALUE.INITIATIVE_STATUS,
      );

      expect(propertyTermOf(HEADER_ENTITY, healthPath, ANNOTATION_TERM.HIDDEN)).toBe(true);
      expect(propertyTermOf(HEADER_ENTITY, initiativePath, ANNOTATION_TERM.HIDDEN)).toBe(
        true,
      );
    });

    /** The reason walk is several lines; a single-line field would cut it to the first reason. */
    it("declares the reason walk a multi-line text", () => {
      expect(
        propertyTermOf(HEADER_ENTITY, HEALTH_REASONS_TEXT, ANNOTATION_TERM.MULTI_LINE_TEXT),
      ).toBe(true);
    });

    /** The gate form replaces the hand-built tile; a field missing from it is a gate figure the page stops showing. */
    it("declares the gate form over passed, total, both coverage figures, the run's sprint and when it executed", () => {
      expect(fieldGroupHolding(HEADER_ENTITY, GATE_FORM_ANCHOR)).toEqual([
        ...GATE_FORM_FIELDS,
      ]);
    });
  });

  describe("with no adverse signal", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedHierarchyOnlyWorld();
    });

    /** Healthy is the one band that reads as good news, so it must not share the neutral colour. */
    it("colours Healthy health Success", async () => {
      const statuses = await readHeaderStatuses(world.workspaceId);

      expect(statuses).toMatchObject({
        health: HEALTH.HEALTHY,
        healthCriticality: CRITICALITY.SUCCESS,
      });
    });

    /** With no run the gate has nothing to report; a colour here would paint an absent gate green or red. */
    it("leaves the gate uncoloured when the workspace holds no run", async () => {
      expect(await readGateStatus(world.workspaceId)).toEqual({
        gateFailed: null,
        gateCriticality: null,
      });
    });
  });

  describe("with a failing gate run", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await recordBareRun(service, FAILING_RUN_METRICS);
    });

    /** A run with failures is the gate's one bad state, so its tag must read as an error, not as a pass. */
    it("colours the gate Error", async () => {
      expect(await readGateStatus(world.workspaceId)).toEqual({
        gateFailed: FAILING_RUN_METRICS.failed,
        gateCriticality: CRITICALITY.ERROR,
      });
    });
  });

  describe("with a clean gate run", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await recordBareRun(service, PASSING_RUN_METRICS);
    });

    /** Zero failures is a pass; treating zero as a failure would paint every clean gate red. */
    it("colours the gate Success", async () => {
      expect(await readGateStatus(world.workspaceId)).toEqual({
        gateFailed: 0,
        gateCriticality: CRITICALITY.SUCCESS,
      });
    });
  });

  describe("with a High defect on the backlog story", () => {
    let world: DayOneWorld;

    beforeAll(async () => {
      world = await seedDayOneWorld();
      await logStoryDefect(service, STORY_REFERENCE, DEFECT_INPUT);
    });

    /** Struggling is the band that must read as an error, or the worst state looks like a warning. */
    it("colours Struggling health Error", async () => {
      const statuses = await readHeaderStatuses(world.workspaceId);

      expect(statuses).toMatchObject({
        health: HEALTH.STRUGGLING,
        healthCriticality: CRITICALITY.ERROR,
      });
    });

    /** The text cell is the only place the walk renders now; it must keep the order and the depth the list showed. */
    it("renders the reason walk as one line per reason, outermost first, each deeper line indented further", async () => {
      const lines = reasonLinesOf(await readHealthReasonsText(world.workspaceId));

      expect(lines.map(line => line.body)).toEqual([
        expect.stringContaining(STRUGGLING_REASON_TARGETS[0]),
        expect.stringContaining(STRUGGLING_REASON_TARGETS[1]),
        expect.stringContaining(DEFECT_INPUT.title),
      ]);
      expect(lines[2].body).toContain(STRUGGLING_REASON_TARGETS[2]);
      expect(lines[0].indent).toBe(0);
      expect(lines[1].indent).toBeGreaterThan(lines[0].indent);
      expect(lines[2].indent).toBeGreaterThan(lines[1].indent);
    });
  });
});
