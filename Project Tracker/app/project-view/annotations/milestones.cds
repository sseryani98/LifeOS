using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.Milestones with {
  ID                @UI.Hidden;
  createdAt         @UI.Hidden;
  createdBy         @UI.Hidden;
  modifiedAt        @UI.Hidden;
  modifiedBy        @UI.Hidden;
  fricewType        @Common.Text: fricewType.name  @Common.TextArrangement: #TextOnly;
  status            @Common.Text: statusText       @Common.TextArrangement: #TextOnly;
  statusText        @UI.Hidden;
  statusCriticality @UI.Hidden;
  sprintPosition    @UI.Hidden;
  workspaceId       @UI.Hidden;
};

// Status, its colour, the stage count and health are filled after the read, so
// the store cannot sort or filter on them.
annotate svc.Milestones with @(
  UI.CreateHidden                : true,
  UI.DeleteHidden                : true,
  Capabilities.SortRestrictions  : {NonSortableProperties: [
    status,
    statusText,
    statusCriticality,
    taskCount,
    health
  ]},
  Capabilities.FilterRestrictions: {NonFilterableProperties: [
    status,
    statusText,
    statusCriticality,
    taskCount,
    health
  ]}
);

// The chain header renders no derived status: the stages below it are the status.
annotate svc.Milestones with @UI.FieldGroup #ChainHeader: {Data: [
  {
    $Type: 'UI.DataField',
    Value: story
  },
  {
    $Type: 'UI.DataField',
    Value: fricewType_code
  },
  {
    $Type: 'UI.DataField',
    Value: description
  },
  {
    $Type: 'UI.DataField',
    Value: shipsUi
  },
  {
    $Type: 'UI.DataField',
    Value: taskCount
  }
]};

// Earlier sprint first, then board position within it: the selector's order.
annotate svc.Milestones with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : story,
      ![@HTML5.CssDefaults]: {width: '18%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : description,
      ![@HTML5.CssDefaults]: {width: '40%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : fricewType_code,
      ![@HTML5.CssDefaults]: {width: '14%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : sprintName,
      ![@HTML5.CssDefaults]: {width: '14%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : status,
      Criticality          : statusCriticality,
      ![@HTML5.CssDefaults]: {width: '14%'}
    }
  ],
  PresentationVariant: {
    SortOrder     : [
      {Property: sprintPosition},
      {Property: position}
    ],
    Visualizations: ['@UI.LineItem']
  }
};
