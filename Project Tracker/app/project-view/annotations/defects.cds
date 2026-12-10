using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.Defects with {
  ID                  @UI.Hidden;
  createdAt           @UI.Hidden;
  createdBy           @UI.Hidden;
  modifiedAt          @UI.Hidden;
  modifiedBy          @UI.Hidden;
  severity            @Common.Text: severity.name  @Common.TextArrangement: #TextOnly;
  status              @Common.Text: status.name    @Common.TextArrangement: #TextOnly;
  description         @UI.MultiLineText;
  statusRank          @UI.Hidden;
  severityRank        @UI.Hidden;
  statusCriticality   @UI.Hidden;
  severityCriticality @UI.Hidden;
};

// The register is written only through the verbs; numberText and scope are
// filled after the read, so the store cannot sort or filter on them.
annotate svc.Defects with @(
  UI.CreateHidden                : true,
  UI.DeleteHidden                : true,
  Capabilities.SortRestrictions  : {NonSortableProperties: [
    numberText,
    scope
  ]},
  Capabilities.FilterRestrictions: {NonFilterableProperties: [
    numberText,
    scope
  ]}
);

annotate svc.Defects with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : numberText,
      ![@HTML5.CssDefaults]: {width: '8%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : severity_code,
      Criticality          : severityCriticality,
      ![@HTML5.CssDefaults]: {width: '10%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : status_code,
      Criticality          : statusCriticality,
      ![@HTML5.CssDefaults]: {width: '9%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : scope,
      ![@HTML5.CssDefaults]: {width: '13%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : title,
      ![@HTML5.CssDefaults]: {width: '20%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : resolution,
      ![@HTML5.CssDefaults]: {width: '15%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : description,
      ![@HTML5.CssDefaults]: {width: '25%'}
    }
  ],
  PresentationVariant: {
    SortOrder     : [
      {Property: statusRank},
      {Property: severityRank},
      {Property: number}
    ],
    Visualizations: ['@UI.LineItem']
  }
};
