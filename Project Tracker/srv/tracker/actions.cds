using {TrackerService} from './entities';

// The header form's three writes. They hang off the Workspace and the
// Initiative, never off ProjectView, which has no write path.
extend TrackerService.Workspaces with actions {
  action saveFocus(currentFocus: LargeString);
  action addNarrativeEntry(kind: String(30), text: LargeString);
};

extend TrackerService.Initiatives with actions {
  action complete(mergeCommit: String(60), tag: String(30)) returns many String(61);
};
