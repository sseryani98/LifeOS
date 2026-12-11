import { WorkspaceHeaderValidator } from "../../../../srv/modules/tracker/workspaceHeaderValidator.js";
import {
  COMPLETION_FACTS,
  FORM_STATUS,
  FRM_KEY,
} from "../../../shared/data/workspaceHeader.js";
import {
  ACCEPTED_NARRATIVE_ENTRIES,
  CURRENT_STATUS,
  MISSING_MERGE_COMMIT_FACTS,
  MISSING_TAG_FACTS,
  NO_COMPLETION_FACTS,
  REFUSED_KIND_ENTRIES,
} from "../data/workspaceHeaderEntries.js";
import { buildFormRequestDouble } from "../support/workspaceHeaderValidatorModule.js";

describe("the header form's input rules", () => {
  const validator = new WorkspaceHeaderValidator();

  describe("a narrative entry", () => {
    /** The three narrative kinds are the human half of the log, so the form must take each of them. */
    it.each(ACCEPTED_NARRATIVE_ENTRIES)(
      "accepts a $kind entry with text",
      entry => {
        const double = buildFormRequestDouble(entry);

        validator.validateNarrativeEntry(double.request, entry);

        expect(double.refusals).toEqual([]);
      },
    );

    /** A form able to write a machine or migration kind would let a person forge what only a verb or the cutover may record. */
    it.each(REFUSED_KIND_ENTRIES)(
      "refuses kind $kind as not permitted",
      entry => {
        const double = buildFormRequestDouble(entry);

        validator.validateNarrativeEntry(double.request, entry);

        expect(double.refusals).toEqual([
          { status: FORM_STATUS.BAD_REQUEST, key: FRM_KEY.KIND_NOT_PERMITTED },
        ]);
      },
    );
  });

  describe("a sprint completion", () => {
    /** An Active sprint with both git facts is the one legal completion, so it must pass untouched. */
    it("accepts an Active sprint completed with its merge commit and tag", () => {
      const double = buildFormRequestDouble(COMPLETION_FACTS);

      validator.validateCompletion(
        double.request,
        CURRENT_STATUS.ACTIVE,
        COMPLETION_FACTS,
      );

      expect(double.refusals).toEqual([]);
    });

    /** A Complete sprint records how it landed; one without its merge commit is a git fact nobody can trace. */
    it.each(MISSING_MERGE_COMMIT_FACTS)(
      "refuses %j as missing its merge commit",
      facts => {
        const double = buildFormRequestDouble(facts);

        validator.validateCompletion(
          double.request,
          CURRENT_STATUS.ACTIVE,
          facts,
        );

        expect(double.refusals).toEqual([
          {
            status: FORM_STATUS.BAD_REQUEST,
            key: FRM_KEY.MERGE_COMMIT_REQUIRED,
          },
        ]);
      },
    );

    /** Without its tag a Complete sprint names no release, so the completion must be refused. */
    it.each(MISSING_TAG_FACTS)("refuses %j as missing its tag", facts => {
      const double = buildFormRequestDouble(facts);

      validator.validateCompletion(
        double.request,
        CURRENT_STATUS.ACTIVE,
        facts,
      );

      expect(double.refusals).toEqual([
        { status: FORM_STATUS.BAD_REQUEST, key: FRM_KEY.TAG_REQUIRED },
      ]);
    });

    /** Input errors accumulate, so a form missing both facts learns of both in one round trip. */
    it("refuses a completion with neither fact under both keys", () => {
      const double = buildFormRequestDouble(NO_COMPLETION_FACTS);

      validator.validateCompletion(
        double.request,
        CURRENT_STATUS.ACTIVE,
        NO_COMPLETION_FACTS,
      );

      expect(double.refusals).toHaveLength(2);
      expect(double.refusals).toEqual(
        expect.arrayContaining([
          {
            status: FORM_STATUS.BAD_REQUEST,
            key: FRM_KEY.MERGE_COMMIT_REQUIRED,
          },
          { status: FORM_STATUS.BAD_REQUEST, key: FRM_KEY.TAG_REQUIRED },
        ]),
      );
    });

    /** The only transition is Active to Complete, so completing a Complete sprint again would overwrite its recorded facts. */
    it("refuses to complete a sprint that is already Complete as a conflict", () => {
      const double = buildFormRequestDouble(COMPLETION_FACTS);

      validator.validateCompletion(
        double.request,
        CURRENT_STATUS.COMPLETE,
        COMPLETION_FACTS,
      );

      expect(double.refusals).toEqual([
        { status: FORM_STATUS.CONFLICT, key: FRM_KEY.ALREADY_COMPLETE },
      ]);
    });

    /** A Complete sprint is refused whole; judging its blank facts too would answer field errors for inputs that cannot matter. */
    it("refuses an already Complete sprint as the conflict alone, whatever facts it carries", () => {
      const double = buildFormRequestDouble(NO_COMPLETION_FACTS);

      validator.validateCompletion(
        double.request,
        CURRENT_STATUS.COMPLETE,
        NO_COMPLETION_FACTS,
      );

      expect(double.refusals).toEqual([
        { status: FORM_STATUS.CONFLICT, key: FRM_KEY.ALREADY_COMPLETE },
      ]);
    });
  });
});
