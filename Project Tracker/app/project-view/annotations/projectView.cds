using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.ProjectView : ID with @UI.Hidden;

annotate svc.ProjectView with {
  currentFocus                       @UI.MultiLineText;
  healthReasonsText                  @UI.MultiLineText;
  priorSprintOpenWorkText            @UI.MultiLineText;
  healthCriticality                  @UI.Hidden;
  currentInitiativeStatusCriticality @UI.Hidden;
  nextActionKindCriticality          @UI.Hidden;
  nextActionStatusCriticality        @UI.Hidden;
  nextActionStatus                   @Common.Text: nextActionStatusText  @Common.TextArrangement: #TextOnly;
  nextActionStatusText               @UI.Hidden;
  gateCriticality                    @UI.Hidden;
};

annotate svc.ProjectView with @UI.HeaderInfo: {
  TypeName      : '{i18n>ProjectView.typeName}',
  TypeNamePlural: '{i18n>ProjectView.typeNamePlural}',
  Title         : {Value: name}
};

annotate svc.ProjectView with @UI.DataPoint #Health: {
  Value      : health,
  Criticality: healthCriticality
};

annotate svc.ProjectView with @UI.DataPoint #InitiativeStatus: {
  Value      : currentInitiativeStatus,
  Criticality: currentInitiativeStatusCriticality
};

// The KPI tag's number is the failed count; Error above zero, else Success.
annotate svc.ProjectView with @UI.DataPoint #GateFailed: {
  Value      : gateFailed,
  Criticality: gateCriticality
};

// The failed count is the KPI tag's, so the form leaves it out.
annotate svc.ProjectView with @UI.FieldGroup #Gate: {Data: [
  {
    $Type: 'UI.DataField',
    Value: gatePassed
  },
  {
    $Type: 'UI.DataField',
    Value: gateTotal
  },
  {
    $Type: 'UI.DataField',
    Value: gateLinesPct
  },
  {
    $Type: 'UI.DataField',
    Value: gateBranchesPct
  },
  {
    $Type: 'UI.DataField',
    Value: gateInitiativeName
  },
  {
    $Type: 'UI.DataField',
    Value: gateExecutedAt
  }
]};

annotate svc.ProjectView with @UI.FieldGroup #NextAction: {Data: [
  {
    $Type: 'UI.DataField',
    Value: nextActionStory
  },
  {
    $Type: 'UI.DataField',
    Value: nextActionStepCode
  },
  {
    $Type: 'UI.DataField',
    Value: nextActionLabel
  },
  {
    $Type: 'UI.DataField',
    Value: nextActionDescription
  },
  {
    $Type: 'UI.DataField',
    Value: nextActionDriver
  },
  {
    $Type: 'UI.DataField',
    Value: nextActionRequiresHuman
  },
  {
    $Type                    : 'UI.DataField',
    Value                    : nextActionStatus,
    Criticality              : nextActionStatusCriticality,
    CriticalityRepresentation: #WithIcon
  },
  {
    $Type                    : 'UI.DataField',
    Value                    : nextActionKind,
    Criticality              : nextActionKindCriticality,
    CriticalityRepresentation: #WithIcon
  }
]};
