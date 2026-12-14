using AdminService as svc from '../../../srv/admin-service';

annotate svc.ProviderAccounts with {
  ID         @UI.Hidden;
  createdAt  @UI.Hidden;
  createdBy  @UI.Hidden;
  modifiedAt @UI.Hidden;
  modifiedBy @UI.Hidden;
};

annotate svc.ProviderConnections with {
  ID                        @UI.Hidden;
  createdAt                 @UI.Hidden;
  createdBy                 @UI.Hidden;
  modifiedAt                @UI.Hidden;
  modifiedBy                @UI.Hidden;
  lastSyncStatusCriticality @UI.Hidden;
  lastSyncStatus            @Common: {
    Text           : lastSyncStatusType.name,
    TextArrangement: #TextOnly
  };
};

annotate svc.SyncStatusTypes with {
  code  @UI.Hidden  @Common: {
    Text           : name,
    TextArrangement: #TextOnly
  };
};

annotate svc.ProviderConnections with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : displayName,
      ![@HTML5.CssDefaults]: {width: '30%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : lastSyncAt,
      ![@HTML5.CssDefaults]: {width: '20%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : lastSyncStatus,
      Criticality          : lastSyncStatusCriticality,
      ![@HTML5.CssDefaults]: {width: '15%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : lastErrorMessage,
      ![@HTML5.CssDefaults]: {width: '35%'}
    }
  ],
  PresentationVariant: {
    SortOrder     : [{Property: displayName}],
    Visualizations: ['@UI.LineItem']
  }
};

annotate svc.ProviderAccounts with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : accountName,
      ![@HTML5.CssDefaults]: {width: '50%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : externalAccountId,
      ![@HTML5.CssDefaults]: {width: '50%'}
    }
  ],
  PresentationVariant: {
    SortOrder     : [{Property: accountName}],
    Visualizations: ['@UI.LineItem']
  }
};
