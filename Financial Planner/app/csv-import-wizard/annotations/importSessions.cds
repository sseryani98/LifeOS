using TransactionService as svc from '../../../srv/transaction-service';

annotate svc.ImportSessions with {
  ID                      @UI.Hidden;
  createdAt               @UI.Hidden;
  createdBy               @UI.Hidden;
  modifiedAt              @UI.Hidden;
  modifiedBy              @UI.Hidden;
  state                   @Common      : {
    Text           : stateType.name,
    TextArrangement: #TextOnly
  };
  newCount                @Common.Label: '{i18n>ImportSession.newCount}';
  clearedCount            @Common.Label: '{i18n>ImportSession.clearedCount}';
  clearedAmount           @Common.Label: '{i18n>ImportSession.clearedAmount}';
  progressPercent         @Common.Label: '{i18n>ImportSession.progressPercent}';
  duplicateCount          @Common.Label: '{i18n>ImportSession.duplicateCount}';
  undecidedDuplicateCount @Common.Label: '{i18n>ImportSession.undecidedDuplicateCount}';
  duplicatesSkippedCount  @Common.Label: '{i18n>ImportSession.duplicatesSkippedCount}';
  excludedCount           @Common.Label: '{i18n>ImportSession.excludedCount}';
  toImportCount           @Common.Label: '{i18n>ImportSession.toImportCount}';
  pendingSkippedCount     @Common.Label: '{i18n>ImportSession.pendingSkippedCount}';
};

annotate svc.ImportSessionStateTypes with {
  code  @UI.Hidden  @Common: {
    Text           : name,
    TextArrangement: #TextOnly
  };
};

annotate svc.ImportBucketTypes with {
  code  @UI.Hidden  @Common: {
    Text           : name,
    TextArrangement: #TextOnly
  };
};

annotate svc.DuplicateDecisionTypes with {
  code  @UI.Hidden  @Common: {
    Text           : name,
    TextArrangement: #TextOnly
  };
};

annotate svc.PurchaseCategories with {
  ID         @UI.Hidden  @Common: {
    Text           : name,
    TextArrangement: #TextOnly
  };
  createdAt  @UI.Hidden;
  createdBy  @UI.Hidden;
  modifiedAt @UI.Hidden;
  modifiedBy @UI.Hidden;
};
