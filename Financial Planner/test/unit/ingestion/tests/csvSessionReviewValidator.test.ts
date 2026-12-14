import { CsvSessionReviewValidator } from "../../../../srv/modules/ingestion/csvSessionReviewValidator.js";

import {
  APPLY_ONE_TARGET,
  ATTRIBUTION_CARD_IDS,
  CORRECTED_DATE,
  FOREIGN_CARD_ID,
  ROW_PATCH_ALL_NULL,
  ROW_PATCH_CATEGORY_ONLY,
  ROW_PATCH_FULL,
  ROW_PATCH_NULL_REFUSALS,
} from "../data/csvSessionValidators.js";

describe("CsvSessionReviewValidator", () => {
  describe("validateRowPatch", () => {
    /** Real values on every writable element, with the categories emptied, are a legal edit. */
    it("accepts parsed values with emptied categories", () => {
      expect(CsvSessionReviewValidator.validateRowPatch(ROW_PATCH_FULL)).toEqual([]);
    });

    /** A category-only edit sends no parsed value, so an absent key must not read as an emptied one. */
    it("accepts a PATCH that leaves the parsed values out", () => {
      expect(CsvSessionReviewValidator.validateRowPatch(ROW_PATCH_CATEGORY_ONLY)).toEqual([]);
    });

    /** Each parsed value is part of the Transaction the row becomes, so emptying one is refused under its own key and target. */
    it.each(ROW_PATCH_NULL_REFUSALS)("refuses an emptied $field with $messageKey", refusal => {
      expect(CsvSessionReviewValidator.validateRowPatch({ [refusal.field]: null })).toEqual([refusal]);
    });

    /** Errors accumulate, so a PATCH emptying all four reports all four rather than the first. */
    it("reports every emptied value of one PATCH", () => {
      const errors = CsvSessionReviewValidator.validateRowPatch(ROW_PATCH_ALL_NULL);

      expect(errors).toHaveLength(4);
      expect(errors).toEqual(expect.arrayContaining([...ROW_PATCH_NULL_REFUSALS]));
    });
  });

  describe("validateRowCard", () => {
    /** The session's own card and its supplementary are the choices the Card column offers, so either is a legal edit. */
    it.each(ATTRIBUTION_CARD_IDS)("accepts attribution card %s", cardId => {
      expect(CsvSessionReviewValidator.validateRowCard({ cardInstance_ID: cardId }, ATTRIBUTION_CARD_IDS)).toEqual([]);
    });

    /** A row booked to another family's card misstates that card's spend and escapes this import's dedup scope. */
    it("refuses a card outside the attribution cards with csv.rowCardNotAttributable", () => {
      expect(CsvSessionReviewValidator.validateRowCard({ cardInstance_ID: FOREIGN_CARD_ID }, ATTRIBUTION_CARD_IDS)).toEqual([
        { field: "cardInstance_ID", messageKey: "csv.rowCardNotAttributable" },
      ]);
    });

    /** An emptied card is already refused as csv.rowCardRequired; a second error would turn that refusal into a multiple-error one. */
    it("leaves an emptied card to the required check", () => {
      expect(CsvSessionReviewValidator.validateRowCard({ cardInstance_ID: null }, ATTRIBUTION_CARD_IDS)).toEqual([]);
    });

    /** A category-only edit sends no card, so an absent key must not read as a foreign one. */
    it("accepts a PATCH that leaves the card out", () => {
      expect(CsvSessionReviewValidator.validateRowCard(ROW_PATCH_CATEGORY_ONLY, ATTRIBUTION_CARD_IDS)).toEqual([]);
    });
  });

  describe("validateApplyTargets", () => {
    /** The source plus one target is the two rows the bulk apply asks for. */
    it("accepts a single target", () => {
      expect(CsvSessionReviewValidator.validateApplyTargets(APPLY_ONE_TARGET)).toEqual([]);
    });

    /** An empty target list would copy nothing yet report success, so the action refuses it. */
    it.each([[[]], [null]])("refuses target list %p with applyNeedsTwoRows", targets => {
      expect(CsvSessionReviewValidator.validateApplyTargets(targets)).toEqual([
        expect.objectContaining({ messageKey: "ingestion.csv.applyNeedsTwoRows" }),
      ]);
    });
  });

  describe("validateCorrection", () => {
    /** A typed correction goes on to the re-decode, which owns whether it parses. */
    it("accepts a typed correction", () => {
      expect(CsvSessionReviewValidator.validateCorrection(CORRECTED_DATE)).toEqual([]);
    });

    /** Moving an Excluded row with nothing typed would re-decode the same failing line. */
    it.each(["", null, undefined])("refuses correction %p with csv.correctionRequired", value => {
      expect(CsvSessionReviewValidator.validateCorrection(value)).toEqual([
        { field: "correctedValue", messageKey: "csv.correctionRequired" },
      ]);
    });
  });
});
