import { BaseService } from "../shared/baseService.js";
import type { CategorizationService } from "../categorization/categorizationService.js";

import { CsvImportMapper } from "./csvImportMapper.js";
import { CsvSessionMapper } from "./csvSessionMapper.js";
import type { DeduplicationService } from "./deduplicationService.js";
import type { ParsedCsvFields, StagingRowPatch, UserSetFlags } from "./types.js";

/**
 * Re-runs dedup and categorization for one staged row whose date, amount,
 * description or card changed, so the review never shows a verdict made on
 * values the row no longer holds.
 */
export class CsvRowEvaluationService extends BaseService {
  private readonly categorizationService: CategorizationService;
  private readonly dedupService: DeduplicationService;

  /**
   * Creates the evaluator over the import's dedup and categorization engines.
   * @param dedupService Engine that finds a booked charge the row repeats.
   * @param categorizationService Engine that suggests the row's vendor and categories.
   */
  constructor(dedupService: DeduplicationService, categorizationService: CategorizationService) {
    super("integration.csv");
    this.dedupService = dedupService;
    this.categorizationService = categorizationService;
  }

  /**
   * Judges the row's fields again and returns what changes on it.
   * @param fields The row's date, amount, description and card.
   * @param flags The row's user-set flags; a flagged value is never replaced.
   * @returns The patch: bucket, match, suggestion and the unflagged values.
   */
  async evaluateRow(fields: ParsedCsvFields, flags: UserSetFlags): Promise<StagingRowPatch> {
    const dedup = await this.dedupService.evaluate(
      CsvImportMapper.toCandidate(fields),
    );
    const suggestion = await this.categorizationService.categorize(fields);
    return CsvSessionMapper.toEvaluationPatch(dedup, suggestion, flags);
  }
}
