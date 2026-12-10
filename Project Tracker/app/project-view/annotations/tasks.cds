using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.Tasks with {
  ID                @UI.Hidden;
  createdAt         @UI.Hidden;
  createdBy         @UI.Hidden;
  modifiedAt        @UI.Hidden;
  modifiedBy        @UI.Hidden;
  kind              @Common.Text: kind.name    @Common.TextArrangement: #TextOnly;
  status            @Common.Text: status.name  @Common.TextArrangement: #TextOnly;
  statusCriticality @UI.Hidden;
  kindCriticality   @UI.Hidden;
};

annotate svc.Tasks with @(
  UI.CreateHidden: true,
  UI.DeleteHidden: true
);

annotate svc.Tasks with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : position,
      ![@HTML5.CssDefaults]: {width: '6%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : step.name,
      ![@HTML5.CssDefaults]: {width: '14%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : step.description,
      ![@HTML5.CssDefaults]: {width: '26%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : kind_code,
      Criticality          : kindCriticality,
      ![@HTML5.CssDefaults]: {width: '10%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : status_code,
      Criticality          : statusCriticality,
      ![@HTML5.CssDefaults]: {width: '10%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : startedAt,
      ![@HTML5.CssDefaults]: {width: '12%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : completedAt,
      ![@HTML5.CssDefaults]: {width: '12%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : step.driver,
      ![@HTML5.CssDefaults]: {width: '10%'}
    }
  ],
  PresentationVariant: {
    SortOrder     : [{Property: position}],
    Visualizations: ['@UI.LineItem']
  }
};
