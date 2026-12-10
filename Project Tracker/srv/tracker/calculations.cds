using {TrackerService} from './entities';

// Criticality columns carry OData's values (Error 1, Warning 2, Success 3,
// Information 5, None 0): a neutral code answers 0, never null, so it still
// reads as no status.
extend projection TrackerService.Initiatives with {
  @Common.Label: '{i18n>Initiative.statusCriticality}'
  case status.code
    when 'Active'   then 5
    when 'Complete' then 3
    else 0
  end as statusCriticality : Integer
};

extend projection TrackerService.Tasks with {
  @Common.Label: '{i18n>Task.statusCriticality}'
  case status.code
    when 'complete'   then 3
    when 'inProgress' then 5
    else 0
  end as statusCriticality : Integer,

  @Common.Label: '{i18n>Task.kindCriticality}'
  case kind.code
    when 'Recommended' then 5
    else 0
  end as kindCriticality : Integer
};

extend projection TrackerService.Subtasks with {
  @Common.Label: '{i18n>Subtask.statusCriticality}'
  case status.code
    when 'complete' then 3
    else 0
  end as statusCriticality : Integer
};

// The ranks are the register's default order, shared with the project_view
// verb: Open above Closed, then the worst severity first.
extend projection TrackerService.Defects with {
  @Common.Label: '{i18n>Defect.statusCriticality}'
  case status.code
    when 'Open' then 5
    else 0
  end as statusCriticality : Integer,

  @Common.Label: '{i18n>Defect.severityCriticality}'
  case severity.code
    when 'Critical' then 1
    when 'High'     then 1
    else 2
  end as severityCriticality : Integer,

  @Common.Label: '{i18n>Defect.statusRank}'
  case status.code
    when 'Open' then 1
    else 2
  end as statusRank : Integer,

  @Common.Label: '{i18n>Defect.severityRank}'
  case severity.code
    when 'Critical' then 1
    when 'High'     then 2
    when 'Medium'   then 3
    else 4
  end as severityRank : Integer
};

extend projection TrackerService.Activities with {
  @Common.Label: '{i18n>Activity.actorCriticality}'
  case actor.kind.code
    when 'human' then 5
    else 0
  end as actorCriticality : Integer
};

extend projection TrackerService.TaskQueueItems with {
  @Common.Label: '{i18n>TaskQueueItem.statusCriticality}'
  case statusCode
    when 'complete'   then 3
    when 'inProgress' then 5
    else 0
  end as statusCriticality : Integer,

  @Common.Label: '{i18n>TaskQueueItem.kindCriticality}'
  case kindCode
    when 'Recommended' then 5
    else 0
  end as kindCriticality : Integer
};
