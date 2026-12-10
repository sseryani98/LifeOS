import type cds from "@sap/cds";

import { CODES } from "../shared/constants.js";

import { SPRINT_PLANNING } from "./constants.js";

/**
 * The planning dialog's own input rule. Every per-row rule lives in the shared
 * create-handlers, so both callers meet it; this one is the dialog's alone,
 * judged on its action input before anything is written.
 */
export class SprintPlanningValidator {
  /**
   * A story is added only to an Active sprint; a Complete one records what
   * shipped. The refusal names the sprints that would be accepted.
   * @param req Request the error accumulates on.
   * @param targetStatus The targeted sprint's stored status.
   * @param activeInitiativeNames The workspace's Active sprints, by name.
   */
  validateAddStoryTarget(
    req: cds.Request,
    targetStatus: string,
    activeInitiativeNames: readonly string[],
  ): void {
    if (targetStatus === CODES.INITIATIVE_STATUS.ACTIVE) return;
    req.error({
      code: SPRINT_PLANNING.KEYS.INITIATIVE_NOT_ACTIVE,
      message: SPRINT_PLANNING.KEYS.INITIATIVE_NOT_ACTIVE,
      status: SPRINT_PLANNING.BAD_REQUEST_STATUS,
      args: [activeInitiativeNames.join(SPRINT_PLANNING.LIST_SEPARATOR)],
    });
  }
}
