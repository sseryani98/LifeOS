using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.Activities with {
  ID               @UI.Hidden;
  createdAt        @UI.Hidden;
  createdBy        @UI.Hidden;
  modifiedAt       @UI.Hidden;
  modifiedBy       @UI.Hidden;
  kind             @Common.Text: kind.name        @Common.TextArrangement: #TextOnly;
  actor            @Common.Text: actor.name       @Common.TextArrangement: #TextOnly;
  actorKind        @Common.Text: actor.kind.name  @Common.TextArrangement: #TextOnly;
  payload          @UI.MultiLineText;
  actorCriticality @UI.Hidden;
};

annotate svc.Activities with @(
  UI.CreateHidden: true,
  UI.DeleteHidden: true
);

annotate svc.Activities with @UI: {
  LineItem           : [
    {
      $Type                : 'UI.DataField',
      Value                : occurredAt,
      ![@HTML5.CssDefaults]: {width: '14%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : kind_code,
      ![@HTML5.CssDefaults]: {width: '12%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : actor_code,
      ![@HTML5.CssDefaults]: {width: '12%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : actorKind,
      Criticality          : actorCriticality,
      ![@HTML5.CssDefaults]: {width: '9%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : target,
      ![@HTML5.CssDefaults]: {width: '18%'}
    },
    {
      $Type                : 'UI.DataField',
      Value                : payload,
      ![@HTML5.CssDefaults]: {width: '35%'}
    }
  ],
  PresentationVariant: {
    SortOrder     : [{
      Property  : occurredAt,
      Descending: true
    }],
    Visualizations: ['@UI.LineItem']
  }
};
