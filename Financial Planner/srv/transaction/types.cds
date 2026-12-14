using {TransactionService} from '../transaction-service';
using {com.financialplanner.SharePercent, com.financialplanner.ShareAmount} from '../../db/transactions/schema';

extend service TransactionService with {
  type CsvImportFile {
    fileName    : String;
    fileContent : LargeString;
  }

  type CsvImportSummary {
    importLogId      : UUID;
    transactionCount : Integer;
    totalAmount      : Decimal(15, 2);
    topVendorName    : String;
    newVendorNames   : many String;
  }

  type SplitResult {
    transactionId : UUID;
    mySharePct    : SharePercent;
    myShareAmount : ShareAmount;
    isRecurring   : Boolean;
  }

  type SplitSuggestion {
    mySharePct       : SharePercent;
    myShareAmount    : ShareAmount;
    splitDescription : String;
    isRecurring      : Boolean;
  }

  type BulkCategorizeResult {
    updatedCount : Integer;
  }

  type ReCategorizeResult {
    recategorizedCount : Integer;
    skippedCount       : Integer;
  }
}
