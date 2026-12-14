using TransactionService as svc from '../../../srv/transaction-service';

annotate svc.CardInstances with {
  marketCard            @Common: {
    Text           : marketCard.name,
    TextArrangement: #TextOnly
  };
  openImportState       @Common: {
    Text           : openImportStateType.name,
    TextArrangement: #TextOnly,
    Label          : '{i18n>CardInstance.openImportState}'
  };
  openImportCriticality @UI.Hidden;
};

// Step 1's card table: every card that can still take an import, main and
// supplementary, with an open import shown so the user knows to resume it.
annotate svc.CardInstances with @UI: {
  LineItem #ImportCards                    : [
    {
      $Type                : 'UI.DataField',
      Value                : marketCard_ID,
      Label                : '{i18n>ImportSession.cardInstance}',
      ![@HTML5.CssDefaults]: {width: '40%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : cardholderName,
      ![@HTML5.CssDefaults]: {width: '40%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : openImportState,
      Criticality          : openImportCriticality,
      ![@HTML5.CssDefaults]: {width: '20%'}
    }
  ],
  PresentationVariant #ImportCards         : {
    SortOrder     : [{Property: marketCard_ID}],
    Visualizations: ['@UI.LineItem#ImportCards']
  },
  SelectionPresentationVariant #ImportCards: {
    SelectionVariant   : {SelectOptions: [{
      PropertyName: lifecycleState,
      Ranges      : [{
        Sign  : #E,
        Option: #EQ,
        Low   : 'Closed'
      }]
    }]},
    PresentationVariant: ![@UI.PresentationVariant#ImportCards]
  }
};
