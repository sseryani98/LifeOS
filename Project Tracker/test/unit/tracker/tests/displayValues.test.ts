import { CRITICALITY } from "../../../../srv/modules/tracker/constants.js";
import { DisplayValues } from "../../../../srv/modules/tracker/displayValues.js";
import {
  CRITICALITY_CODES,
  STAGE_ADDRESS,
  STAGE_REFERENCES,
} from "../data/displayValues.js";

describe("the tracker's display values", () => {
  describe("criticality", () => {
    /** A mapped code must take its domain's colour, or the page shows a Struggling workspace in neutral grey. */
    it("reads a mapped code's colour from its domain", () => {
      expect(
        DisplayValues.toCriticality(CRITICALITY.HEALTH, CRITICALITY_CODES.MAPPED),
      ).toBe(CRITICALITY.HEALTH[CRITICALITY_CODES.MAPPED]);
    });

    /** A code the map lacks still renders, neutral, rather than as a missing value the annotation cannot colour. */
    it("falls back to neutral for an unmapped code", () => {
      expect(
        DisplayValues.toCriticality(CRITICALITY.HEALTH, CRITICALITY_CODES.UNMAPPED),
      ).toBe(CRITICALITY.NONE);
    });

    /** No code means nothing to colour; a neutral tag there would claim a status the row does not have. */
    it.each(CRITICALITY_CODES.ABSENT)("answers null for code %p", code => {
      expect(DisplayValues.toCriticality(CRITICALITY.HEALTH, code)).toBeNull();
    });
  });

  describe("references", () => {
    /** Stories are addressed workspace-first; a bare story ID collides across workspaces. */
    it("qualifies a story by its workspace", () => {
      expect(DisplayValues.toStoryReference(STAGE_ADDRESS)).toBe(
        STAGE_REFERENCES.STORY,
      );
    });

    /** Completion events are matched by this target; any other shape loses the completer and the recency order. */
    it("files a stage's events under its story reference and step", () => {
      expect(DisplayValues.toStageTarget(STAGE_ADDRESS)).toBe(
        STAGE_REFERENCES.STAGE,
      );
    });
  });
});
