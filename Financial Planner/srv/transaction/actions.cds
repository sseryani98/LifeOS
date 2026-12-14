using {
  TransactionService,
  TransactionService.CsvImportFile,
  TransactionService.CsvImportSummary,
  TransactionService.SplitResult,
  TransactionService.SplitSuggestion,
  TransactionService.BulkCategorizeResult,
  TransactionService.ReCategorizeResult
} from './types';
using {TransactionService.ImportSessions, TransactionService.ImportStagingRows} from './entities';
using {com.financialplanner.SharePercent, com.financialplanner.ShareAmount} from '../../db/transactions/schema';

extend service TransactionService with {
  action   startCsvImport(cardInstance_ID: UUID @mandatory,
                          files: many CsvImportFile)              returns ImportSessions;

  action   applyCsvCategorization(sourceRow_ID: UUID @mandatory,
                                  targetRow_IDs: many UUID);

  action   splitTransaction(transactionId: UUID @mandatory,
                            mySharePct: SharePercent,
                            myShareAmount: ShareAmount,
                            splitDescription: String,
                            isRecurring: Boolean)                 returns SplitResult;

  function suggestRecurringSplit(transactionId: UUID @mandatory ) returns SplitSuggestion;

  action   bulkCategorize(transactionIds: many UUID,
                          vendor_ID: UUID @mandatory,
                          purchaseType_ID: UUID,
                          earningCategory_ID: UUID)               returns BulkCategorizeResult;

  action   correctCategorization(transactionId: UUID @mandatory,
                                 vendor_ID: UUID     @mandatory,
                                 purchaseType_ID: UUID,
                                 earningCategory_ID: UUID);

  action   reCategorize(transactionIds: many UUID)                returns ReCategorizeResult;
}

extend ImportStagingRows with actions {
  action clear();
  action undoClear();
  action clearMatching();
  action skip();
  action importAnyway();
  action moveToNew();
};

extend ImportSessions with actions {
  action discard();
  action save() returns CsvImportSummary;
};
