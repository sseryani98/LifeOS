using TransactionService as svc from '../../../srv/transaction-service';

annotate svc.ImportStagingRows with {
  ID                           @UI.Hidden;
  createdAt                    @UI.Hidden;
  createdBy                    @UI.Hidden;
  modifiedAt                   @UI.Hidden;
  modifiedBy                   @UI.Hidden;
  session                      @UI.Hidden;
  file                         @UI.Hidden;
  filledBy                     @UI.Hidden;
  matchedTransaction           @UI.Hidden;
  suggestedVendor              @UI.Hidden;
  suggestedPurchaseType        @UI.Hidden;
  suggestedEarningCategory     @UI.Hidden;
  vendorUserSet                @UI.Hidden;
  purchaseTypeUserSet          @UI.Hidden;
  earningCategoryUserSet       @UI.Hidden;
  priorVendorUserSet           @UI.Hidden;
  priorPurchaseTypeUserSet     @UI.Hidden;
  priorEarningCategoryUserSet  @UI.Hidden;
  isCleared                    @UI.Hidden;
  canClear                     @UI.Hidden;
  canUndoClear                 @UI.Hidden;
  canDecide                    @UI.Hidden;
  canMoveToNew                 @UI.Hidden;
  bucketCriticality            @UI.Hidden;
  duplicateDecisionCriticality @UI.Hidden;
  errorCriticality             @UI.Hidden;
  bucket                       @Common      : {
    Text           : bucketType.name,
    TextArrangement: #TextOnly
  };
  duplicateDecision            @Common      : {
    Text           : duplicateDecisionType.name,
    TextArrangement: #TextOnly
  };
  vendor                       @Common      : {
    Text           : vendor.name,
    TextArrangement: #TextOnly
  };
  purchaseType                 @Common      : {
    Text           : purchaseType.name,
    TextArrangement: #TextOnly
  };
  earningCategory              @Common      : {
    Text           : earningCategory.name,
    TextArrangement: #TextOnly
  };
  cardInstance                 @Common      : {
    Text           : cardInstance.marketCard.name,
    TextArrangement: #TextOnly
  };
  matchedPostedAt              @Common.Label: '{i18n>ImportStagingRow.matchedPostedAt}';
  matchedRawDescription        @Common.Label: '{i18n>ImportStagingRow.matchedRawDescription}';
  matchedAmount                @Common.Label: '{i18n>ImportStagingRow.matchedAmount}';
  fileName                     @Common.Label: '{i18n>ImportStagingRow.fileName}';
};

// Row actions re-read the counts and all three tables, since a row can leave
// one for another; a path relative to the row left the badges stale.
annotate svc.ImportStagingRows with actions {
  clear         @(
    Common.Label           : '{i18n>ImportStagingRow.clear}',
    Core.OperationAvailable: in.canClear,
    Common.SideEffects     : {
      TargetProperties: ['/TransactionService.EntityContainer/ImportSessions'],
      TargetEntities  : [
        in.session,
        in.session.newRows,
        in.session.duplicateRows,
        in.session.excludedRows
      ]
    }
  );
  clearMatching @(
    Common.Label           : '{i18n>ImportStagingRow.clearMatching}',
    Core.OperationAvailable: in.canClear,
    Common.SideEffects     : {
      TargetProperties: ['/TransactionService.EntityContainer/ImportSessions'],
      TargetEntities  : [
        in.session,
        in.session.newRows,
        in.session.duplicateRows,
        in.session.excludedRows
      ]
    }
  );
  undoClear     @(
    Common.Label           : '{i18n>ImportStagingRow.undoClear}',
    Core.OperationAvailable: in.canUndoClear,
    Common.SideEffects     : {
      TargetProperties: ['/TransactionService.EntityContainer/ImportSessions'],
      TargetEntities  : [
        in.session,
        in.session.newRows,
        in.session.duplicateRows,
        in.session.excludedRows
      ]
    }
  );
  skip          @(
    Common.Label           : '{i18n>ImportStagingRow.skip}',
    Core.OperationAvailable: in.canDecide,
    Common.SideEffects     : {
      TargetProperties: ['/TransactionService.EntityContainer/ImportSessions'],
      TargetEntities  : [
        in.session,
        in.session.newRows,
        in.session.duplicateRows,
        in.session.excludedRows
      ]
    }
  );
  importAnyway  @(
    Common.Label           : '{i18n>ImportStagingRow.importAnyway}',
    Core.OperationAvailable: in.canDecide,
    Common.SideEffects     : {
      TargetProperties: ['/TransactionService.EntityContainer/ImportSessions'],
      TargetEntities  : [
        in.session,
        in.session.newRows,
        in.session.duplicateRows,
        in.session.excludedRows
      ]
    }
  );
  moveToNew     @(
    Common.Label           : '{i18n>ImportStagingRow.moveToNew}',
    Core.OperationAvailable: in.canMoveToNew,
    Common.SideEffects     : {
      TargetProperties: ['/TransactionService.EntityContainer/ImportSessions'],
      TargetEntities  : [
        in.session,
        in.session.newRows,
        in.session.duplicateRows,
        in.session.excludedRows
      ]
    }
  );
};

// An edit of a parsed value re-runs dedup and categorization on the server,
// which can move the row to the duplicates and replace its suggested values.
annotate svc.ImportStagingRows with @Common.SideEffects #Reevaluate: {
  SourceProperties: [
    postedAt,
    amount,
    rawDescription,
    cardInstance_ID
  ],
  TargetProperties: [
    'bucket',
    'vendor_ID',
    'purchaseType_ID',
    'earningCategory_ID',
    'suggestedVendor_ID',
    'suggestedPurchaseType_ID',
    'suggestedEarningCategory_ID',
    'suggestionConfidence',
    '/TransactionService.EntityContainer/ImportSessions'
  ],
  TargetEntities  : [
    session,
    session.newRows,
    session.duplicateRows
  ]
};

annotate svc.ImportStagingRows with @UI: {
  SelectionFields         : [
    postedAt,
    rawDescription,
    amount
  ],
  LineItem #New           : [
    {
      $Type                : 'UI.DataFieldForAction',
      Action               : 'TransactionService.clear',
      Label                : '{i18n>ImportStagingRow.clear}',
      Inline               : true,
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '34%'}
    },
    {
      $Type                : 'UI.DataFieldForAction',
      Action               : 'TransactionService.clearMatching',
      Label                : '{i18n>ImportStagingRow.clearMatching}',
      Inline               : true,
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '33%'}
    },
    {
      $Type                : 'UI.DataFieldForAction',
      Action               : 'TransactionService.undoClear',
      Label                : '{i18n>ImportStagingRow.undoClear}',
      Inline               : true,
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '33%'}
    }
  ],
  PresentationVariant #New: {
    SortOrder     : [{Property: rawDescription}],
    GroupBy       : [rawDescription],
    Visualizations: ['@UI.LineItem#New']
  }
};

annotate svc.ImportStagingRows with @UI: {
  LineItem #Duplicate           : [
    {
      $Type                : 'UI.DataField',
      Value                : postedAt,
      Label                : '{i18n>ImportStagingRow.csvPostedAt}',
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '8%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : rawDescription,
      Label                : '{i18n>ImportStagingRow.csvRawDescription}',
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '13%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : amount,
      Label                : '{i18n>ImportStagingRow.csvAmount}',
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '8%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : matchedPostedAt,
      ![@UI.Importance]    : #Low,
      ![@HTML5.CssDefaults]: {width: '8%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : matchedRawDescription,
      ![@UI.Importance]    : #Low,
      ![@HTML5.CssDefaults]: {width: '13%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : matchedAmount,
      ![@UI.Importance]    : #Low,
      ![@HTML5.CssDefaults]: {width: '8%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : duplicateDecision,
      Criticality          : duplicateDecisionCriticality,
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '13%'}
    },
    {
      $Type                : 'UI.DataFieldForAction',
      Action               : 'TransactionService.skip',
      Label                : '{i18n>ImportStagingRow.skip}',
      Inline               : true,
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '6%'}
    },
    {
      $Type                : 'UI.DataFieldForAction',
      Action               : 'TransactionService.importAnyway',
      Label                : '{i18n>ImportStagingRow.importAnyway}',
      Inline               : true,
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '12%'}
    },
    {
      $Type                : 'UI.DataFieldForAction',
      Action               : 'TransactionService.moveToNew',
      Label                : '{i18n>ImportStagingRow.moveToNew}',
      Inline               : true,
      ![@UI.Importance]    : #High,
      ![@HTML5.CssDefaults]: {width: '11%'}
    }
  ],
  PresentationVariant #Duplicate: {
    SortOrder     : [{Property: rawDescription}],
    GroupBy       : [rawDescription],
    Visualizations: ['@UI.LineItem#Duplicate']
  }
};

annotate svc.ImportStagingRows with @UI: {
  LineItem #Excluded           : [
    {
      $Type                : 'UI.DataField',
      Value                : sourceRowNumber,
      ![@HTML5.CssDefaults]: {width: '8%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : fileName,
      ![@HTML5.CssDefaults]: {width: '17%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : errorField,
      Criticality          : errorCriticality,
      ![@HTML5.CssDefaults]: {width: '10%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : rawLine,
      ![@HTML5.CssDefaults]: {width: '45%'}
    },
    {
      $Type                : 'UI.DataFieldForAction',
      Action               : 'TransactionService.moveToNew',
      Label                : '{i18n>ImportStagingRow.moveToNew}',
      Inline               : true,
      ![@HTML5.CssDefaults]: {width: '20%'}
    }
  ],
  PresentationVariant #Excluded: {
    SortOrder     : [{Property: rawDescription}],
    GroupBy       : [rawDescription],
    Visualizations: ['@UI.LineItem#Excluded']
  }
};
