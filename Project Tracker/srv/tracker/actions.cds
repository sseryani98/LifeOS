using {TrackerService} from './entities';
using {TrackerService.SprintStoryRow} from './types';

// Bound to Workspace and Initiative, never ProjectView: that read view has no write path.
extend TrackerService.Workspaces with actions {
  action saveFocus(currentFocus: LargeString);
  action addNarrativeEntry(kind: String(30), text: LargeString);
  action planSprint(name: String(60), goal: LargeString, branch: String(60), stories: many SprintStoryRow) returns TrackerService.Initiatives;
};

extend TrackerService.Initiatives with actions {
  action complete(mergeCommit: String(60), tag: String(30))                                                returns many String(61);
  action addStory(storyId: String(30), fricewType: String(30), description: LargeString, shipsUi: Boolean) returns TrackerService.Milestones;
};
