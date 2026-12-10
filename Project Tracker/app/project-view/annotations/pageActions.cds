using TrackerService as svc from '../../../srv/tracker-service';

annotate svc.ProjectView with actions {
  saveFocus         @Common.SideEffects          : {
    TargetProperties: [
      'in/currentFocus',
      'in/currentFocusChangedAt'
    ],
    TargetEntities  : [in.activities]
  }
  (currentFocus     @UI.ParameterDefaultValue    : in.currentFocus );

  addNarrativeEntry @Common.SideEffects          : {TargetEntities: [in.activities]};

  planSprint        @Common.DefaultValuesFunction: 'TrackerService.planSprintDefaults'
                    @Common.SideEffects          : {
    TargetProperties: [
      'in/currentInitiativeID',
      'in/currentInitiativeName',
      'in/currentInitiativeStatus',
      'in/currentInitiativeStatusCriticality',
      'in/priorSprintOpenWorkText',
      'in/nextActionStory',
      'in/nextActionStepCode',
      'in/nextActionLabel',
      'in/nextActionDescription',
      'in/nextActionKind',
      'in/nextActionKindCriticality',
      'in/nextActionDriver',
      'in/nextActionStatus',
      'in/nextActionStatusText',
      'in/nextActionStatusCriticality',
      'in/nextActionTier',
      'in/health',
      'in/healthCriticality',
      'in/healthSummary',
      'in/healthReasonsText'
    ],
    TargetEntities  : [
      in.stories,
      in.taskQueue,
      in.activities
    ]
  };
};

annotate svc.ProjectView with actions {
  saveFocus         @Common.Label: '{i18n>PageAction.saveFocus}'
  (currentFocus     @Common.Label: '{i18n>Workspace.currentFocus}' );

  addNarrativeEntry @Common.Label: '{i18n>PageAction.addNarrativeEntry}'
  (kind             @Common.Label: '{i18n>PageAction.narrativeKind}',
  text              @Common.Label: '{i18n>PageAction.narrativeText}'
  );

  planSprint        @Common.Label: '{i18n>PageAction.planSprint}'
  (name             @Common.Label: '{i18n>PageAction.sprintName}',
  goal              @Common.Label: '{i18n>Initiative.goal}',
  branch            @Common.Label: '{i18n>Initiative.branch}',
  storyId           @Common.Label: '{i18n>Milestone.storyId}',
  fricewType        @Common.Label: '{i18n>Milestone.fricewType}',
  description       @Common.Label: '{i18n>Milestone.description}',
  shipsUi           @Common.Label: '{i18n>Milestone.shipsUi}'
  );
};

annotate svc.Initiatives with actions {
  complete     @Common.Label: '{i18n>PageAction.complete}'
  (mergeCommit @Common.Label: '{i18n>Initiative.mergeCommit}',
  tag          @Common.Label: '{i18n>Initiative.tag}'
  );

  addStory     @Common.Label: '{i18n>PageAction.addStory}'
  (storyId     @Common.Label: '{i18n>Milestone.storyId}',
  fricewType   @Common.Label: '{i18n>Milestone.fricewType}',
  description  @Common.Label: '{i18n>Milestone.description}',
  shipsUi      @Common.Label: '{i18n>Milestone.shipsUi}'
  );
};
