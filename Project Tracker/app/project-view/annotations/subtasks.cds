using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.Subtasks with {
  ID                @UI.Hidden;
  createdAt         @UI.Hidden;
  createdBy         @UI.Hidden;
  modifiedAt        @UI.Hidden;
  modifiedBy        @UI.Hidden;
  status            @Common.Text: status.name  @Common.TextArrangement: #TextOnly;
  statusCriticality @UI.Hidden;
};

annotate svc.Subtasks with @(
  UI.CreateHidden: true,
  UI.DeleteHidden: true
);

annotate svc.Subtasks with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : position,
      ![@HTML5.CssDefaults]: {width: '8%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : step.name,
      ![@HTML5.CssDefaults]: {width: '25%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : step.description,
      ![@HTML5.CssDefaults]: {width: '52%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : status_code,
      Criticality          : statusCriticality,
      ![@HTML5.CssDefaults]: {width: '15%'}
    }
  ],
  PresentationVariant: {
    SortOrder     : [{Property: position}],
    Visualizations: ['@UI.LineItem']
  }
};
