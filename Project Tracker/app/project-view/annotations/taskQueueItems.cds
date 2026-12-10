using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.TaskQueueItems:ID with @UI.Hidden;

annotate svc.TaskQueueItems with {
  milestoneId        @UI.Hidden;
  initiativeId       @UI.Hidden;
  workspaceId        @UI.Hidden;
  storyId            @UI.Hidden;
  stepCode           @UI.Hidden;
  stepPosition       @UI.Hidden;
  milestonePosition  @UI.Hidden;
  initiativePosition @UI.Hidden;
  tier               @UI.Hidden;
  statusCriticality  @UI.Hidden;
  kindCriticality    @UI.Hidden;
  statusCode         @Common.Text: taskStatus.name  @Common.TextArrangement: #TextOnly;
};

// Tier and blocker are filled after the read, so the store cannot sort or
// filter on them.
annotate svc.TaskQueueItems with @(
  UI.CreateHidden                : true,
  UI.DeleteHidden                : true,
  Capabilities.SortRestrictions  : {NonSortableProperties: [
    tier,
    blockerStepCode
  ]},
  Capabilities.FilterRestrictions: {NonFilterableProperties: [
    tier,
    blockerStepCode
  ]}
);

// No SortOrder: the queue's order leads with the story's tier, computed on read
// and no column, so the read handler ranks the whole queue when no sort is sent.
annotate svc.TaskQueueItems with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : story,
      ![@HTML5.CssDefaults]: {width: '20%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : stepName,
      ![@HTML5.CssDefaults]: {width: '20%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : kindCode,
      Criticality          : kindCriticality,
      ![@HTML5.CssDefaults]: {width: '15%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : statusCode,
      Criticality          : statusCriticality,
      ![@HTML5.CssDefaults]: {width: '15%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : driver,
      ![@HTML5.CssDefaults]: {width: '15%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : blockerStepCode,
      ![@HTML5.CssDefaults]: {width: '15%'}
    }
  ],
  PresentationVariant: {Visualizations: ['@UI.LineItem']}
};
