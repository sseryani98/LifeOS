using {TrackerService} from './entities';
using {TrackerService.SprintStoryRow} from './types';

// Bound to the view the page holds, so side effects name what they refresh.
extend TrackerService.ProjectView with actions {
  action saveFocus(currentFocus: LargeString  @UI.MultiLineText );

  action addNarrativeEntry(kind: String(30)   @Common: {
    ValueListWithFixedValues,
    ValueList: {
      CollectionPath: 'NarrativeKinds',
      Parameters    : [{
        $Type            : 'Common.ValueListParameterOut',
        LocalDataProperty: kind,
        ValueListProperty: 'code'
      }]
    }
  },
                           text: LargeString  @mandatory  @UI.MultiLineText  );
};

// No mandatory term here: it would refuse a dialog row with its own error, so the
// planning dialog and plan_sprint would report different errors for one rule.
extend TrackerService.Workspaces with actions {
  action planSprint(name: String(60), goal: LargeString, branch: String(60), stories: many SprintStoryRow) returns TrackerService.Initiatives;
};

// mergeCommit and tag stay optional: Complete refuses each under its own key.
extend TrackerService.Initiatives with actions {
  action complete(mergeCommit: String(60), tag: String(30))                                                returns many String(61);
  action addStory(storyId: String(30), fricewType: String(30), description: LargeString, shipsUi: Boolean) returns TrackerService.Milestones;
};
