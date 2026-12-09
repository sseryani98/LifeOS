using {TrackerService} from '../tracker-service';

extend service TrackerService with {
  type HealthReasonItem {
    @Common.Label: '{i18n>HealthReasonItem.depth}'
    depth      : Integer;

    @Common.Label: '{i18n>HealthReasonItem.signal}'
    signal     : String(30);

    @Common.Label: '{i18n>HealthReasonItem.band}'
    band       : String(30);

    @Common.Label: '{i18n>HealthReasonItem.targetKind}'
    targetKind : String(30);

    @Common.Label: '{i18n>HealthReasonItem.target}'
    target     : String(120);

    @Common.Label: '{i18n>HealthReasonItem.detail}'
    detail     : String(200);
  };

  // Deliberately no @mandatory: Milestone's annotations and create handler judge
  // every row, so the planning dialog and plan_sprint fail on the same rule.
  type SprintStoryRow {
    @Common.Label: '{i18n>SprintStoryRow.storyId}'
    storyId     : String(30);

    @Common.Label: '{i18n>SprintStoryRow.fricewType}'
    fricewType  : String(30);

    @Common.Label: '{i18n>SprintStoryRow.description}'
    description : LargeString;

    @Common.Label: '{i18n>SprintStoryRow.shipsUi}'
    shipsUi     : Boolean;
  };

  type PriorSprintOpenItem {
    @Common.Label: '{i18n>PriorSprintOpenItem.initiativeName}'
    initiativeName : String(60);

    @Common.Label: '{i18n>PriorSprintOpenItem.storyRef}'
    storyRef       : String(61);
  };
}
