import cds from "@sap/cds";

import { CategorizationDataService } from "./modules/categorization/categorizationDataService.js";
import { CategorizationService } from "./modules/categorization/categorizationService.js";
import { CsvImportDataService } from "./modules/ingestion/csvImportDataService.js";
import { CsvImportSaveService } from "./modules/ingestion/csvImportSaveService.js";
import { CsvImportService } from "./modules/ingestion/csvImportService.js";
import { CsvRowEvaluationService } from "./modules/ingestion/csvRowEvaluationService.js";
import { CsvSessionClearService } from "./modules/ingestion/csvSessionClearService.js";
import { CsvSessionDataService } from "./modules/ingestion/csvSessionDataService.js";
import { CsvSessionFacade } from "./modules/ingestion/csvSessionFacade.js";
import { CsvSessionReviewService } from "./modules/ingestion/csvSessionReviewService.js";
import { CsvSessionSaveService } from "./modules/ingestion/csvSessionSaveService.js";
import { CsvSessionStartService } from "./modules/ingestion/csvSessionStartService.js";
import { CsvStagingRowDataService } from "./modules/ingestion/csvStagingRowDataService.js";
import { CsvStagingRowFacade } from "./modules/ingestion/csvStagingRowFacade.js";
import { DeduplicationDataService } from "./modules/ingestion/deduplicationDataService.js";
import { DeduplicationService } from "./modules/ingestion/deduplicationService.js";
import { TransactionDataService } from "./modules/transaction/transactionDataService.js";
import { TransactionFacade } from "./modules/transaction/transactionFacade.js";
import { TransactionService as TransactionEngine } from "./modules/transaction/transactionService.js";
import { TransactionSplitService } from "./modules/transaction/transactionSplitService.js";

/** Transaction ingestion, categorization, splitting, listing. */
export default class TransactionService extends cds.ApplicationService {
  /**
   * Wires the CSV import session and its staged rows, and the split /
   * categorization actions, sharing one categorization engine for pre-fill
   * and learning. Everything stays in init: the test harness calls it on the
   * served service, which never inherits a helper method of this class.
   * @returns Resolves once handlers are registered and base init completes.
   */
  async init(): Promise<void> {
    const categorizationService = new CategorizationService(
      new CategorizationDataService(),
    );
    const importData = new CsvImportDataService();
    const sessionData = new CsvSessionDataService();
    const rowData = new CsvStagingRowDataService();
    const dedupService = new DeduplicationService(new DeduplicationDataService());
    const importService = new CsvImportService(importData, dedupService, categorizationService);
    new CsvSessionFacade(
      this,
      new CsvSessionStartService(importService, importData, sessionData),
      new CsvSessionSaveService(sessionData, new CsvImportSaveService(importData)),
    ).registerHandlers();
    new CsvStagingRowFacade(
      this,
      new CsvSessionReviewService(
        rowData,
        new CsvRowEvaluationService(dedupService, categorizationService),
        importService,
        importData,
      ),
      new CsvSessionClearService(rowData),
    ).registerHandlers();
    const transactionDataService = new TransactionDataService();
    new TransactionFacade(
      this,
      new TransactionEngine(transactionDataService, categorizationService),
      new TransactionSplitService(transactionDataService),
    ).registerHandlers();
    return super.init();
  }
}
