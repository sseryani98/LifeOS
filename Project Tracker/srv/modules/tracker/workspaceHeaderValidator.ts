import type cds from "@sap/cds";

import { CODES } from "../shared/constants.js";

import { HEADER_FORM } from "./constants.js";
import type { CompletionFactsInput, NarrativeEntryInput } from "./types.js";

/**
 * The header form's input rules. The narrative kinds are a partition of a code
 * list that also holds the machine and migration kinds, so the code list alone
 * cannot refuse a forged machine entry; this does.
 */
export class WorkspaceHeaderValidator {
  /**
   * A narrative entry is one of the three human narrative kinds and has text.
   * @param req Request the errors accumulate on.
   * @param entry The kind and text submitted.
   */
  validateNarrativeEntry(req: cds.Request, entry: NarrativeEntryInput): void {
    if (!HEADER_FORM.NARRATIVE_KINDS.includes(entry.kind ?? "")) {
      req.error({
        code: HEADER_FORM.KEYS.KIND_NOT_PERMITTED,
        message: HEADER_FORM.KEYS.KIND_NOT_PERMITTED,
        target: "kind",
        status: 400,
      });
    }
    if (!entry.text?.trim()) {
      req.error({
        code: HEADER_FORM.KEYS.TEXT_REQUIRED,
        message: HEADER_FORM.KEYS.TEXT_REQUIRED,
        target: "text",
        status: 400,
      });
    }
  }

  /**
   * Only an Active sprint completes, and it records both git facts as it does.
   * A Complete one is refused whole, so its recorded facts are never judged.
   * @param req Request the errors accumulate on.
   * @param currentStatus The sprint's stored status.
   * @param facts The merge commit and tag submitted.
   */
  validateCompletion(
    req: cds.Request,
    currentStatus: string,
    facts: CompletionFactsInput,
  ): void {
    if (currentStatus === CODES.INITIATIVE_STATUS.COMPLETE) {
      req.error({
        code: HEADER_FORM.KEYS.ALREADY_COMPLETE,
        message: HEADER_FORM.KEYS.ALREADY_COMPLETE,
        status: 409,
      });
      return;
    }
    if (!facts.mergeCommit?.trim()) {
      req.error({
        code: HEADER_FORM.KEYS.MERGE_COMMIT_REQUIRED,
        message: HEADER_FORM.KEYS.MERGE_COMMIT_REQUIRED,
        target: "mergeCommit",
        status: 400,
      });
    }
    if (!facts.tag?.trim()) {
      req.error({
        code: HEADER_FORM.KEYS.TAG_REQUIRED,
        message: HEADER_FORM.KEYS.TAG_REQUIRED,
        target: "tag",
        status: 400,
      });
    }
  }
}
