using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.Decisions with {
  ID            @UI.Hidden;
  createdAt     @UI.Hidden;
  createdBy     @UI.Hidden;
  modifiedAt    @UI.Hidden;
  modifiedBy    @UI.Hidden;
  rationaleText @UI.MultiLineText;
  rationale     @UI.Hidden;
};

// Both texts are filled after the read, so the store cannot sort or filter on them.
annotate svc.Decisions with @(
  UI.CreateHidden                : true,
  UI.DeleteHidden                : true,
  Capabilities.SortRestrictions  : {NonSortableProperties: [
    rationaleText,
    targetText
  ]},
  Capabilities.FilterRestrictions: {NonFilterableProperties: [
    rationaleText,
    targetText
  ]}
);

// The ID tie-break keeps same-day decisions in one order on every read.
annotate svc.Decisions with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : decision,
      ![@HTML5.CssDefaults]: {width: '35%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : rationaleText,
      ![@HTML5.CssDefaults]: {width: '35%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : targetText,
      ![@HTML5.CssDefaults]: {width: '15%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : decidedAt,
      ![@HTML5.CssDefaults]: {width: '15%'}
    }
  ],
  PresentationVariant: {
    SortOrder     : [
      {
        Property  : decidedAt,
        Descending: true
      },
      {Property: ID}
    ],
    Visualizations: ['@UI.LineItem']
  }
};
