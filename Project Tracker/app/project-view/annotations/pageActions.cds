using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.ProjectView with actions {
  saveFocus         @Common.SideEffects      : {
    TargetProperties: [
      'in/currentFocus',
      'in/currentFocusChangedAt'
    ],
    TargetEntities  : [in.activities]
  }
  (currentFocus     @UI.ParameterDefaultValue: in.currentFocus );

  addNarrativeEntry @Common.SideEffects      : {TargetEntities: [in.activities]};
};

annotate svc.ProjectView with actions {
  saveFocus         @Common.Label: '{i18n>PageAction.saveFocus}'
  (currentFocus     @Common.Label: '{i18n>Workspace.currentFocus}' );

  addNarrativeEntry @Common.Label: '{i18n>PageAction.addNarrativeEntry}'
  (kind             @Common.Label: '{i18n>PageAction.narrativeKind}',
  text              @Common.Label: '{i18n>PageAction.narrativeText}'
  );
};
