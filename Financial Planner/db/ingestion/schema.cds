namespace com.financialplanner;

using {cuid, managed} from '@sap/cds/common';
using {
    com.financialplanner.ProviderType,
    com.financialplanner.LastSyncStatus,
    com.financialplanner.ImportSessionState,
    com.financialplanner.ImportBucket,
    com.financialplanner.DuplicateDecision
} from '../common/enums';
using {com.financialplanner.CardInstance} from '../cards/schema';
using {com.financialplanner.Transaction} from '../transactions/schema';
using {
    com.financialplanner.SyncStatusType,
    com.financialplanner.ImportSessionStateType,
    com.financialplanner.ImportBucketType,
    com.financialplanner.DuplicateDecisionType,
    com.financialplanner.Vendor,
    com.financialplanner.PurchaseType,
    com.financialplanner.EarningCategory
} from '../reference/schema';

// SimpleFIN Bridge connection health and account mapping.
// accessUrlEnc holds the encrypted SimpleFIN Access URL (EncryptionUtility).
// Never store or log the decrypted value.

entity ProviderConnection : cuid, managed {
    providerType       : ProviderType not null                           @mandatory  @Common.Label: '{i18n>ProviderConnection.providerType}';
    displayName        : String(200) not null                            @mandatory  @Common.Label: '{i18n>ProviderConnection.displayName}';
    accessUrlEnc       : String(2000) not null                           @mandatory  @Common.Label: '{i18n>ProviderConnection.accessUrlEnc}';
    lastSyncAt         : Timestamp                                       @Common.Label: '{i18n>ProviderConnection.lastSyncAt}';
    lastSyncStatus     : LastSyncStatus not null default 'never_synced'  @mandatory  @Common.Label: '{i18n>ProviderConnection.lastSyncStatus}';
    lastSyncStatusType : Association to SyncStatusType
                             on lastSyncStatusType.code = lastSyncStatus
                                                                         @Common.Label: '{i18n>ProviderConnection.lastSyncStatus}';
    lastErrorMessage   : String(1000)                                    @Common.Label: '{i18n>ProviderConnection.lastErrorMessage}';
    isActive           : Boolean not null default true                   @mandatory  @Common.Label: '{i18n>ProviderConnection.isActive}';
    accounts           : Association to many ProviderAccount
                             on accounts.providerConnection = $self;
}

entity ProviderAccount : cuid, managed {
    providerConnection : Association to ProviderConnection not null  @mandatory  @Common.Label: '{i18n>ProviderAccount.providerConnection}';
    cardInstance       : Association to CardInstance                 @Common.Label: '{i18n>ProviderAccount.cardInstance}';
    externalAccountId  : String(255) not null                        @mandatory  @Common.Label: '{i18n>ProviderAccount.externalAccountId}';
    accountName        : String(200)                                 @Common.Label: '{i18n>ProviderAccount.accountName}';
    isActive           : Boolean not null default true               @mandatory  @Common.Label: '{i18n>ProviderAccount.isActive}';
}

// One row per CSV import run: the imported file, its target card, and the
// persisted totals shown in the wizard's import history.
entity ImportLog : cuid, managed {
    cardInstance     : Association to CardInstance not null  @mandatory  @Common.Label: '{i18n>ImportLog.cardInstance}';
    fileName         : String(500) not null                  @mandatory  @Common.Label: '{i18n>ImportLog.fileName}';
    importDate       : Timestamp not null                    @mandatory  @Common.Label: '{i18n>ImportLog.importDate}';
    transactionCount : Integer not null                      @mandatory  @Common.Label: '{i18n>ImportLog.transactionCount}';
    totalAmount      : Decimal(15, 2) not null               @mandatory  @Common.Label: '{i18n>ImportLog.totalAmount}';
    skippedCount     : Integer not null default 0            @mandatory  @Common.Label: '{i18n>ImportLog.skippedCount}';
}

// A CSV import under review, kept server-side so an unfinished review survives
// a reload. At most one open session per card; save keeps it as the record.
entity ImportSession : cuid, managed {
    cardInstance     : Association to CardInstance not null        @mandatory  @Common.Label: '{i18n>ImportSession.cardInstance}';
    state            : ImportSessionState not null default 'open'  @mandatory  @Common.Label: '{i18n>ImportSession.state}';
    stateType        : Association to ImportSessionStateType
                           on stateType.code = state
                                                                   @Common.Label: '{i18n>ImportSession.state}';
    wizardStep       : Integer not null                            @mandatory  @Common.Label: '{i18n>ImportSession.wizardStep}';
    showCardColumn   : Boolean not null default false              @mandatory  @Common.Label: '{i18n>ImportSession.showCardColumn}';
    importLog        : Association to ImportLog                    @Common.Label: '{i18n>ImportSession.importLog}';
    files            : Composition of many ImportSessionFile
                           on files.session = $self
                                                                   @Common.Label: '{i18n>ImportSession.files}';
    rows             : Composition of many ImportStagingRow
                           on rows.session = $self
                                                                   @Common.Label: '{i18n>ImportSession.rows}';
    newRows          : Association to many ImportStagingRow
                           on  newRows.session = $self
                           and newRows.bucket  = 'new'
                                                                   @Common.Label: '{i18n>ImportSession.newRows}';
    duplicateRows    : Association to many ImportStagingRow
                           on  duplicateRows.session = $self
                           and duplicateRows.bucket  = 'duplicate'
                                                                   @Common.Label: '{i18n>ImportSession.duplicateRows}';
    excludedRows     : Association to many ImportStagingRow
                           on  excludedRows.session = $self
                           and excludedRows.bucket  = 'excluded'
                                                                   @Common.Label: '{i18n>ImportSession.excludedRows}';
    // The cards a row may be attributed to: the session's card and its supplementary cards.
    attributionCards : Association to many CardInstance
                           on attributionCards.ID                    = cardInstance.ID
                           or attributionCards.parentCardInstance.ID = cardInstance.ID
                                                                   @Common.Label: '{i18n>ImportSession.attributionCards}';
}

// One uploaded file of a session; its text is kept so an Excluded row can be
// re-decoded from its own line.
entity ImportSessionFile : cuid, managed {
    session          : Association to ImportSession not null  @mandatory  @Common.Label: '{i18n>ImportSessionFile.session}';
    fileName         : String(500) not null                   @mandatory  @Common.Label: '{i18n>ImportSessionFile.fileName}';
    fileContent      : LargeString not null                   @mandatory  @Common.Label: '{i18n>ImportSessionFile.fileContent}';
    formatConfigName : String(100) not null                   @mandatory  @Common.Label: '{i18n>ImportSessionFile.formatConfigName}';
    parsedRowCount   : Integer not null default 0             @mandatory  @Common.Label: '{i18n>ImportSessionFile.parsedRowCount}';
    skippedCount     : Integer not null default 0             @mandatory  @Common.Label: '{i18n>ImportSessionFile.skippedCount}';
}

// One parsed row under review. The user-set flags keep a value the user chose
// from being overwritten when an edit re-runs the matcher.
entity ImportStagingRow : cuid, managed {
    session                     : Association to ImportSession not null  @mandatory  @Common.Label: '{i18n>ImportStagingRow.session}';
    file                        : Association to ImportSessionFile not null  @mandatory  @Common.Label: '{i18n>ImportStagingRow.file}';
    sourceRowNumber             : Integer not null                       @mandatory  @Common.Label: '{i18n>ImportStagingRow.sourceRowNumber}';
    bucket                      : ImportBucket not null default 'new'    @mandatory  @Common.Label: '{i18n>ImportStagingRow.bucket}';
    bucketType                  : Association to ImportBucketType
                                      on bucketType.code = bucket
                                                                         @Common.Label: '{i18n>ImportStagingRow.bucket}';
    postedAt                    : Date                                   @Common.Label: '{i18n>ImportStagingRow.postedAt}';
    amount                      : Decimal(15, 2)                         @Common.Label: '{i18n>ImportStagingRow.amount}';
    rawDescription              : String(1000)                           @Common.Label: '{i18n>ImportStagingRow.rawDescription}';
    cardInstance                : Association to CardInstance            @Common.Label: '{i18n>ImportStagingRow.cardInstance}';
    vendor                      : Association to Vendor                  @Common.Label: '{i18n>ImportStagingRow.vendor}';
    purchaseType                : Association to PurchaseType            @Common.Label: '{i18n>ImportStagingRow.purchaseType}';
    earningCategory             : Association to EarningCategory         @Common.Label: '{i18n>ImportStagingRow.earningCategory}';
    vendorUserSet               : Boolean not null default false         @mandatory  @Common.Label: '{i18n>ImportStagingRow.vendorUserSet}';
    purchaseTypeUserSet         : Boolean not null default false         @mandatory  @Common.Label: '{i18n>ImportStagingRow.purchaseTypeUserSet}';
    earningCategoryUserSet      : Boolean not null default false         @mandatory  @Common.Label: '{i18n>ImportStagingRow.earningCategoryUserSet}';
    suggestedVendor             : Association to Vendor                  @Common.Label: '{i18n>ImportStagingRow.suggestedVendor}';
    suggestedPurchaseType       : Association to PurchaseType            @Common.Label: '{i18n>ImportStagingRow.suggestedPurchaseType}';
    suggestedEarningCategory    : Association to EarningCategory         @Common.Label: '{i18n>ImportStagingRow.suggestedEarningCategory}';
    suggestionConfidence        : String(20)                             @Common.Label: '{i18n>ImportStagingRow.suggestionConfidence}';
    isCleared                   : Boolean not null default false         @mandatory  @Common.Label: '{i18n>ImportStagingRow.isCleared}';
    filledBy                    : Association to ImportStagingRow        @Common.Label: '{i18n>ImportStagingRow.filledBy}';
    priorVendorUserSet          : Boolean                                @Common.Label: '{i18n>ImportStagingRow.priorVendorUserSet}';
    priorPurchaseTypeUserSet    : Boolean                                @Common.Label: '{i18n>ImportStagingRow.priorPurchaseTypeUserSet}';
    priorEarningCategoryUserSet : Boolean                                @Common.Label: '{i18n>ImportStagingRow.priorEarningCategoryUserSet}';
    matchedTransaction          : Association to Transaction             @Common.Label: '{i18n>ImportStagingRow.matchedTransaction}';
    duplicateDecision           : DuplicateDecision                      @Common.Label: '{i18n>ImportStagingRow.duplicateDecision}';
    duplicateDecisionType       : Association to DuplicateDecisionType
                                      on duplicateDecisionType.code = duplicateDecision
                                                                         @Common.Label: '{i18n>ImportStagingRow.duplicateDecision}';
    errorField                  : String(20)                             @Common.Label: '{i18n>ImportStagingRow.errorField}';
    errorMessageKey             : String(100)                            @Common.Label: '{i18n>ImportStagingRow.errorMessageKey}';
    errorValue                  : String(1000)                           @Common.Label: '{i18n>ImportStagingRow.errorValue}';
    correctedValue              : String(1000)                           @Common.Label: '{i18n>ImportStagingRow.correctedValue}';
    rawLine                     : String(5000)                           @Common.Label: '{i18n>ImportStagingRow.rawLine}';
}

// The card table marks a card whose import is waiting; that needs the card's
// sessions, which only the ingestion domain knows about.
extend CardInstance with {
    importSessions : Association to many ImportSession
                         on importSessions.cardInstance = $self
                     @Common.Label: '{i18n>CardInstance.importSessions}';
}
