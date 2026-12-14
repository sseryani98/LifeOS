using {TransactionService} from '../transaction-service';
using {com.financialplanner as fp} from '../../db/transactions/schema';
using {
  com.financialplanner.Vendor,
  com.financialplanner.PurchaseType,
  com.financialplanner.PurchaseCategory,
  com.financialplanner.EarningCategory,
  com.financialplanner.CategorizationStatusType,
  com.financialplanner.TransactionSourceType,
  com.financialplanner.ImportSessionStateType,
  com.financialplanner.ImportBucketType,
  com.financialplanner.DuplicateDecisionType
} from '../../db/reference/schema';
using {com.financialplanner.CardInstance, com.financialplanner.MarketCard} from '../../db/cards/schema';
using {
  com.financialplanner.ImportLog,
  com.financialplanner.ImportSession,
  com.financialplanner.ImportSessionFile,
  com.financialplanner.ImportStagingRow
} from '../../db/ingestion/schema';

extend service TransactionService with {
  @odata.draft.enabled
  entity Transactions                        as projection on fp.Transaction;

  entity TransactionSplits                   as projection on fp.TransactionSplit;
  entity MerchantPatterns                    as projection on fp.MerchantPattern;
  entity Vendors                             as projection on Vendor;
  entity PurchaseTypes                       as projection on PurchaseType;
  entity EarningCategories                   as projection on EarningCategory;
  entity CategorizationStatusTypes @readonly as projection on CategorizationStatusType;
  entity TransactionSourceTypes @readonly    as projection on TransactionSourceType;

  entity CardInstances @readonly             as
    projection on CardInstance
    excluding {
      cardNumberEnc,
      cvvFrontEnc,
      cvvBackEnc,
      expiryDateEnc
    };

  entity MarketCards @readonly               as projection on MarketCard;
  entity ImportLogs @readonly                as projection on ImportLog;

  // The review's counts are read per session, never stored: a stored count
  // drifts from the rows the save imports.
  entity ImportSessions                      as
    select from ImportSession as session {
      *,
      (
        select count( * ) from ImportStagingRow as row
        where
              row.session.ID = session.ID
          and row.bucket     = 'new'
      ) as newCount                : Integer,
      (
        select count( * ) from ImportStagingRow as row
        where
              row.session.ID = session.ID
          and row.bucket     = 'new'
          and row.isCleared  = true
      ) as clearedCount            : Integer,
      coalesce(
        (
          select sum(row.amount) from ImportStagingRow as row
          where
                row.session.ID = session.ID
            and row.bucket     = 'new'
            and row.isCleared  = true
        ), 0
      ) as clearedAmount           : Decimal(15, 2),
      coalesce(
        cast(
          round(
            (
              select count( * ) from ImportStagingRow as row
              where
                    row.session.ID = session.ID
                and row.bucket     = 'new'
                and row.isCleared  = true
            ) * 100.0 / nullif(
              (
                select count( * ) from ImportStagingRow as row
                where
                      row.session.ID = session.ID
                  and row.bucket     = 'new'
              ), 0
            ), 0
          ) as Integer
        ), 0
      ) as progressPercent         : Integer,
      (
        select count( * ) from ImportStagingRow as row
        where
              row.session.ID = session.ID
          and row.bucket     = 'duplicate'
      ) as duplicateCount          : Integer,
      (
        select count( * ) from ImportStagingRow as row
        where
              row.session.ID        = session.ID
          and row.bucket            = 'duplicate'
          and row.duplicateDecision = 'undecided'
      ) as undecidedDuplicateCount : Integer,
      (
        select count( * ) from ImportStagingRow as row
        where
              row.session.ID        = session.ID
          and row.bucket            = 'duplicate'
          and row.duplicateDecision = 'skip'
      ) as duplicatesSkippedCount  : Integer,
      (
        select count( * ) from ImportStagingRow as row
        where
              row.session.ID = session.ID
          and row.bucket     = 'excluded'
      ) as excludedCount           : Integer,
      (
        select count( * ) from ImportStagingRow as row
        where
                  row.session.ID        = session.ID
          and (
            (
                  row.bucket            = 'new'
              and row.isCleared         = true
            )
            or (
                  row.bucket            = 'duplicate'
              and row.duplicateDecision = 'import'
            )
          )
      ) as toImportCount           : Integer,
      coalesce(
        (
          select sum(file.skippedCount) from ImportSessionFile as file
          where
            file.session.ID = session.ID
        ), 0
      ) as pendingSkippedCount     : Integer
    };

  // The file text is re-read only server-side; served, it would ride on every file read.
  entity ImportSessionFiles @readonly        as
    projection on ImportSessionFile
    excluding {
      fileContent
    };

  entity ImportStagingRows                   as projection on ImportStagingRow;
  entity ImportSessionStateTypes @readonly   as projection on ImportSessionStateType;
  entity ImportBucketTypes @readonly         as projection on ImportBucketType;
  entity DuplicateDecisionTypes @readonly    as projection on DuplicateDecisionType;
  entity PurchaseCategories @readonly        as projection on PurchaseCategory;

  // Every (PT, EC) combo a vendor has been categorized with, for the object
  // page's suggestions. The stats keys can be null, so one synthetic key stands in.
  @readonly  @cds.redirection.target: false
  entity VendorCategoryAlternatives          as
    select from fp.VendorCategoryStats
    mixin {
      purchaseType    : Association to PurchaseType
                          on purchaseType.ID = $projection.purchaseType_ID;
      earningCategory : Association to EarningCategory
                          on earningCategory.ID = $projection.earningCategory_ID;
    }
    into {
      key vendor_ID || '|' || coalesce(
            purchaseType_ID, ''
          ) || '|' || coalesce(
            earningCategory_ID, ''
          ) as comboKey : String(110),
          vendor_ID,
          purchaseType_ID,
          earningCategory_ID,
          usageCount,
          purchaseType,
          earningCategory
    };
}
