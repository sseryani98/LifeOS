using {TrackerService} from './entities';
using {TrackerService.PlanSprintDefaults} from './types';

// Bound to the view the page holds, so side effects name what they refresh. A
// field its row requires is mandatory here too, so a missing story field is
// caught before the sprint row exists.
extend TrackerService.ProjectView with actions {
  action   saveFocus(currentFocus: LargeString @UI.MultiLineText);

  action   addNarrativeEntry(kind: String(30) @Common: {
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
                             text: LargeString @mandatory @UI.MultiLineText);

  action   planSprint(name: String(60) @mandatory,
                      goal: LargeString @UI.MultiLineText,
                      branch: String(60) @mandatory,
                      storyId: String(30) @mandatory,
                      fricewType: String(30) @mandatory @Common: {
                        ValueListWithFixedValues,
                        ValueList: {
                          CollectionPath: 'FricewType',
                          Parameters    : [{
                            $Type            : 'Common.ValueListParameterOut',
                            LocalDataProperty: fricewType,
                            ValueListProperty: 'code'
                          }]
                        }
                      },
                      description: LargeString @mandatory @UI.MultiLineText,
                      shipsUi: Boolean @mandatory) returns TrackerService.Initiatives;

  function planSprintDefaults()                      returns PlanSprintDefaults;
};

// mergeCommit and tag stay optional: Complete refuses each under its own key.
extend TrackerService.Initiatives with actions {
  action complete(mergeCommit: String(60), tag: String(30)) returns many String(61);

  action addStory(storyId: String(30) @mandatory,
                  fricewType: String(30) @mandatory @Common: {
                    ValueListWithFixedValues,
                    ValueList: {
                      CollectionPath: 'FricewType',
                      Parameters    : [{
                        $Type            : 'Common.ValueListParameterOut',
                        LocalDataProperty: fricewType,
                        ValueListProperty: 'code'
                      }]
                    }
                  },
                  description: LargeString @mandatory @UI.MultiLineText,
                  shipsUi: Boolean @mandatory)              returns TrackerService.Milestones;
};
