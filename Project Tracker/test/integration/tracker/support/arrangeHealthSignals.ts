import type cds from "@sap/cds";

import { LogDefectVerb } from "../../../../mcp/verbs/logDefect.js";
import { ProjectViewVerb } from "../../../../mcp/verbs/projectView.js";
import { RecordTestRunVerb } from "../../../../mcp/verbs/recordTestRun.js";
import { ResolveDefectVerb } from "../../../../mcp/verbs/resolveDefect.js";
import type { TestRunMetrics } from "../../../../mcp/verbs/shared/types.js";
import { STORE_TABLES } from "../../../shared/data/storeTables.js";
import { ACTORS, WORLD } from "../../../shared/data/world.js";
import { DAY_MS } from "../../../shared/data/workspaceHeader.js";
import {
  LIVE_RUN_EXECUTED_AT,
  SEEDED_OPEN_DEFECTS,
} from "../data/workspaceHealth.js";

import type { ReasonKey } from "./readWorkspaceHeader.js";
import { buildVerbContext, expectSuccess } from "./verbHarness.js";

/** Every timer API but the clock itself, left real so CAP, the driver and axios keep running. */
const REAL_TIMER_APIS = [
  "hrtime",
  "nextTick",
  "performance",
  "queueMicrotask",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "requestIdleCallback",
  "cancelIdleCallback",
  "setImmediate",
  "clearImmediate",
  "setInterval",
  "clearInterval",
  "setTimeout",
  "clearTimeout",
] as const;

/**
 * Logs a defect against one story through the real verb.
 * @param service The connected service.
 * @param story The story reference.
 * @param input The defect's severity, title and description.
 * @returns The new defect's identifier.
 */
export const logStoryDefect = async (
  service: cds.Service,
  story: string,
  input: Record<string, unknown>,
): Promise<string> => {
  const logged = expectSuccess(
    await new LogDefectVerb().run(
      buildVerbContext(service, ACTORS.IMPLEMENTER),
      {
        story,
        ...input,
      } as never,
    ),
  );
  return String(logged.defectId);
};

/**
 * Closes a defect through the real verb.
 * @param service The connected service.
 * @param defectId The defect to close.
 * @param resolution How it was resolved; never empty.
 * @returns Resolves once the defect is Closed.
 */
export const resolveStoryDefect = async (
  service: cds.Service,
  defectId: string,
  resolution: string,
): Promise<void> => {
  expectSuccess(
    await new ResolveDefectVerb().run(
      buildVerbContext(service, ACTORS.IMPLEMENTER),
      {
        defect: defectId,
        resolution,
      },
    ),
  );
};

/**
 * Records a run in workspace mode, so it carries no stage link at all.
 * @param service The connected service.
 * @param metrics The run's counts and coverage.
 * @returns Resolves once the run is recorded.
 */
export const recordBareRun = async (
  service: cds.Service,
  metrics: TestRunMetrics,
): Promise<void> => {
  expectSuccess(
    await new RecordTestRunVerb().run(
      buildVerbContext(service, ACTORS.IMPLEMENTER),
      {
        workspace: WORLD.WORKSPACE.slug,
        metrics: { ...metrics },
        executedAt: LIVE_RUN_EXECUTED_AT,
      } as never,
    ),
  );
};

/**
 * Reads the band and the reason walk the project_view verb reports in its header.
 * @param service The connected service.
 * @returns The verb's header health and health reasons.
 */
export const readVerbHeader = async (
  service: cds.Service,
): Promise<{ health: unknown; healthReasons: unknown[] }> => {
  const answered = expectSuccess(
    await new ProjectViewVerb().run(
      buildVerbContext(service, ACTORS.IMPLEMENTER),
      {
        workspace: WORLD.WORKSPACE.slug,
      } as never,
    ),
  );
  const { header } = answered.view as {
    header: { health: unknown; healthReasons: unknown[] };
  };
  return { health: header.health, healthReasons: header.healthReasons };
};

/**
 * Counts the Defects logged against one sprint, Open or Closed.
 * @param initiativeId The sprint.
 * @returns How many rows the register holds against it.
 */
export const countDefectsOnSprint = async (
  initiativeId: string,
): Promise<number> => {
  const rows = (await SELECT.from(STORE_TABLES.ENTITY.Defect)
    .columns("ID")
    .where({ initiative_ID: initiativeId })) as { ID: string }[];
  return rows.length;
};

/**
 * Names the seeded defect each reason detail carries, by the title the load
 * derived, so a walk can be checked against the log without a stored log id.
 * @param details The details of the defect lines, in walk order.
 * @returns Each detail's log identifier, or null when it names no seeded defect.
 */
export const seededLogIdsNamedBy = (details: string[]): (string | null)[] => {
  return details.map(
    detail =>
      SEEDED_OPEN_DEFECTS.find(row => detail.includes(row.title))?.logId ??
      null,
  );
};

/**
 * Finds the line that follows a given one in the walk, so a spec can check a
 * child's own lines sit directly beneath it.
 * @param keys The walk.
 * @param signal The signal of the line looked for.
 * @param target Its target.
 * @returns The next line, or undefined when the line is missing or last.
 */
export const lineAfter = (
  keys: ReasonKey[],
  signal: string,
  target: string,
): ReasonKey | undefined => {
  const index = keys.findIndex(
    key => key.signal === signal && key.target === target,
  );
  return index < 0 ? undefined : keys[index + 1];
};

/**
 * Holds the clock at the present instant, faking the clock alone; every timer
 * stays real. Health reads the caller's clock, so this is how time is moved
 * without back-dating a single row.
 */
export const holdClock = (): void => {
  jest.useFakeTimers({ doNotFake: [...REAL_TIMER_APIS], now: Date.now() });
};

/**
 * Moves the held clock forward by whole days.
 * @param days How far to advance.
 */
export const advanceClockByDays = (days: number): void => {
  jest.setSystemTime(Date.now() + days * DAY_MS);
};

/** Puts the real clock back. */
export const releaseClock = (): void => {
  jest.useRealTimers();
};
