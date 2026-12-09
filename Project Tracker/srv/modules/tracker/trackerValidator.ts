import type cds from "@sap/cds";

import { CODES, HANDLER_KEYS } from "../shared/constants.js";

import type {
  DefectPayload,
  InitiativePayload,
  TestRunPayload,
} from "./types.js";

/**
 * Input rules the model cannot carry: cross-field conditions the pinned
 * compiler has no assertion for, and a code-list check refused under a named
 * key rather than a driver error.
 */
export class TrackerValidator {
  /**
   * A Defect is scoped to a story or to a sprint; an orphan Defect is one the
   * registers cannot show under any Workspace.
   * @param req Request the error accumulates on.
   * @param data The Defect payload being written.
   */
  validateDefectScope(req: cds.Request, data: DefectPayload): void {
    if (!data.milestone_ID && !data.initiative_ID) {
      req.error({
        code: HANDLER_KEYS.DEFECT_SCOPE,
        message: HANDLER_KEYS.DEFECT_SCOPE,
        target: "milestone_ID",
        status: 400,
      });
    }
  }

  /**
   * A Complete Initiative records how it landed. Both fields are nullable while
   * it is Active, which is why this cannot be a not-null column.
   * @param req Request the error accumulates on.
   * @param data The Initiative payload being written.
   */
  validateInitiativeCompletion(
    req: cds.Request,
    data: InitiativePayload,
  ): void {
    if (data.status_code !== CODES.INITIATIVE_STATUS.COMPLETE) return;
    if (!data.mergeCommit?.trim() || !data.tag?.trim()) {
      req.error({
        code: HANDLER_KEYS.INITIATIVE_COMPLETION_FIELDS,
        message: HANDLER_KEYS.INITIATIVE_COMPLETION_FIELDS,
        target: "mergeCommit",
        status: 400,
      });
    }
  }

  /**
   * A story's type is one of the six FRICEW codes. Judged here rather than left
   * to the store's integrity check, so every caller is refused with a key that
   * names the accepted values instead of a driver error at commit.
   * @param req Request the error accumulates on.
   * @param fricewType The type the payload carries.
   */
  validateFricewType(req: cds.Request, fricewType: unknown): void {
    const accepted: readonly unknown[] = CODES.FRICEW_TYPES;
    if (accepted.includes(fricewType)) return;
    req.error({
      code: HANDLER_KEYS.VALUE_NOT_IN_CODE_LIST,
      message: HANDLER_KEYS.VALUE_NOT_IN_CODE_LIST,
      target: "fricewType_code",
      status: 400,
      args: [String(fricewType), CODES.FRICEW_TYPES.join(", ")],
    });
  }

  /**
   * A TestRun cannot report more outcomes than it ran tests: a gate figure built
   * on such a row is one nothing downstream can trust. Zero is the floor for
   * each count, and the model's range annotation enforces it.
   * @param req Request the error accumulates on.
   * @param data The TestRun payload being written, merged with the stored row.
   */
  validateTestRunCounts(req: cds.Request, data: TestRunPayload): void {
    const { total, passed, failed } = data;
    // A missing count is ASSERT_MANDATORY's to report, under its own key.
    if (
      typeof total !== "number" ||
      typeof passed !== "number" ||
      typeof failed !== "number"
    )
      return;
    const pending = data.pending ?? 0;
    if (passed + failed + pending <= total) return;
    req.error({
      code: HANDLER_KEYS.TEST_RUN_COUNTS_EXCEED_TOTAL,
      message: HANDLER_KEYS.TEST_RUN_COUNTS_EXCEED_TOTAL,
      target: "total",
      status: 400,
      args: [passed, failed, pending, total],
    });
  }

  /**
   * A TestRun hangs off the stage that produced it or off the sprint it ran in.
   * @param req Request the error accumulates on.
   * @param data The TestRun payload being written.
   */
  validateTestRunScope(req: cds.Request, data: TestRunPayload): void {
    if (!data.task_ID && !data.initiative_ID) {
      req.error({
        code: HANDLER_KEYS.TEST_RUN_SCOPE,
        message: HANDLER_KEYS.TEST_RUN_SCOPE,
        target: "task_ID",
        status: 400,
      });
    }
  }
}
