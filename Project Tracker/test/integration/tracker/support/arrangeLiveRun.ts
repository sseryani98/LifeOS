import type cds from "@sap/cds";

import { PlanSprintVerb } from "../../../../mcp/verbs/planSprint.js";
import { RecordTestRunVerb } from "../../../../mcp/verbs/recordTestRun.js";
import type { TestRunMetrics, VerbSuccess } from "../../../../mcp/verbs/shared/types.js";
import { ACTORS, STORY_REFERENCE } from "../../../shared/data/world.js";
import { buildSprintPlanInput } from "../../../shared/support/verbInputs.js";
import { STAGE } from "../data/chainStates.js";
import {
  LIVE_RUN_EXECUTED_AT,
  TEST_QUALITY_STARTED_SCRIPT,
} from "../data/workspaceHealth.js";

import { driveChainScript } from "./driveChain.js";
import { buildVerbContext, expectSuccess } from "./verbHarness.js";

/**
 * Drives the backlog story through the verbs until test quality is under way:
 * build and code quality closed, in position order, so every guard allowed it.
 * @param service The connected service.
 * @returns Resolves once test quality is In Progress.
 */
export const driveToTestQualityStarted = async (service: cds.Service): Promise<void> => {
  await driveChainScript(service, STORY_REFERENCE, TEST_QUALITY_STARTED_SCRIPT);
};

/**
 * Records a run against the backlog story's test-quality stage through the
 * real verb, so the run is Task-linked exactly as a live gate run is.
 * @param service The connected service.
 * @param metrics The run's counts and coverage.
 * @param executedAt When the run executed.
 * @returns The verb's success envelope; a refusal fails the arrangement.
 */
export const recordRunExecutedAt = async (
  service: cds.Service,
  metrics: TestRunMetrics,
  executedAt: string,
): Promise<VerbSuccess> => {
  return expectSuccess(
    await new RecordTestRunVerb().run(buildVerbContext(service, ACTORS.IMPLEMENTER), {
      story: STORY_REFERENCE,
      stage: STAGE.TEST_QUALITY,
      metrics: { ...metrics },
      executedAt,
    } as never),
  );
};

/**
 * Records a stage-linked run at the live fixture's execution time, the run the
 * health and gate-tile specs treat as current.
 * @param service The connected service.
 * @param metrics The run's counts and coverage.
 * @returns The verb's success envelope; a refusal fails the arrangement.
 */
export const recordLiveRun = async (
  service: cds.Service,
  metrics: TestRunMetrics,
): Promise<VerbSuccess> => {
  return recordRunExecutedAt(service, metrics, LIVE_RUN_EXECUTED_AT);
};

/**
 * Plans the standard three-story sprint on top of whatever the store holds, so
 * a second Active sprint exists at the next position.
 * @param service The connected service.
 * @returns The planned sprint's identifier.
 */
export const planNextSprint = async (service: cds.Service): Promise<string> => {
  const planned = expectSuccess(
    await new PlanSprintVerb().run(
      buildVerbContext(service, ACTORS.IMPLEMENTER),
      buildSprintPlanInput() as never,
    ),
  );
  return String(planned.initiativeId);
};
