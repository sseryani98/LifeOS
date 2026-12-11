using {TrackerService} from '../tracker-service';
using {TrackerService.HealthReasonItem, TrackerService.PriorSprintOpenItem} from './types';
using {com.lifeos.projecttracker as pt} from '../../db/hierarchy/schema';
using from '../../db/reference/schema';
using from '../../db/methodology/schema';
using from '../../db/registers/schema';

extend service TrackerService with {
  entity Areas              as projection on pt.Area;
  entity Engagements        as projection on pt.Engagement;

  @cds.redirection.target
  entity Workspaces         as projection on pt.Workspace;

  // Health is a function of the rows and the clock, so it is derived on every
  // read and never stored: nothing would know when to recompute it.
  entity Initiatives        as
    projection on pt.Initiative {
      *,
      @Common.Label: '{i18n>Initiative.health}'
      virtual null as health : String(30)
    };

  // `status` is derived from the chain and is not a column, so it is filled on
  // read: nothing can write it and nothing has to remember to recompute it.
  // The workspace is flattened on so the project view's stories can hang off it.
  @cds.redirection.target
  entity Milestones         as
    projection on pt.Milestone {
      *,
      @Common.Label: '{i18n>Milestone.story}'
      initiative.workspace.slug || '/' || storyId as story             : String(61),

      @Common.Label: '{i18n>Milestone.sprintName}'
      initiative.name                             as sprintName        : String(60),

      @Common.Label: '{i18n>Milestone.sprintPosition}'
      initiative.position                         as sprintPosition    : Integer,

      @Common.Label: '{i18n>Milestone.workspaceId}'
      initiative.workspace.ID                     as workspaceId       : UUID,

      @Common.Label: '{i18n>Milestone.status}'
      virtual null                                as status            : String(30),

      @Common.Label: '{i18n>Milestone.statusText}'
      virtual null                                as statusText        : String(60),

      @Common.Label: '{i18n>Milestone.statusCriticality}'
      virtual null                                as statusCriticality : Integer,

      @Common.Label: '{i18n>Milestone.taskCount}'
      virtual null                                as taskCount         : Integer,

      @Common.Label: '{i18n>Milestone.health}'
      virtual null                                as health            : String(30),

      // Create-only input: the create-handler reads it to decide whether a chain
      // is materialised, and nothing stores it.
      @UI.Hidden
      @Core.Computed: false
      @Common.Label : '{i18n>Milestone.createdDone}'
      virtual createdDone                                              : Boolean
    };

  // Same tie as Workspaces, between a Task and the queue view built over it.
  @cds.redirection.target
  entity Tasks              as projection on pt.Task;

  entity Subtasks           as projection on pt.Subtask;

  entity Methodologies      as projection on pt.Methodology;
  entity MethodologySteps   as projection on pt.MethodologyStep;

  entity Defects            as
    projection on pt.Defect {
      *,
      @Common.Label: '{i18n>Defect.numberText}'
      virtual null as numberText : String(12),

      @Common.Label: '{i18n>Defect.scope}'
      virtual null as scope      : String(120)
    };

  entity Decisions          as
    projection on pt.Decision {
      *,
      @Common.Label: '{i18n>Decision.rationaleText}'
      virtual null as rationaleText : LargeString,

      @Common.Label: '{i18n>Decision.targetText}'
      virtual null as targetText    : String(120)
    };

  entity Activities         as
    projection on pt.Activity {
      *,
      @Common.Label: '{i18n>Activity.actorKind}'
      actor.kind.code as actorKind : String(30)
    };

  entity TestRuns           as projection on pt.TestRun;

  // Only the human narrative kinds: the narrative dialog's kind list, which
  // must never offer a kind a verb or the migration writes.
  @readonly
  @cds.redirection.target: false
  entity NarrativeKinds     as projection on pt.ActivityKind
                               where
                                 code in (
                                   'statusUpdate', 'checkpoint', 'lesson'
                                 );

  // Tier and blocker are computed over the whole chain, not the open rows
  // alone, so the read handler fills them and returns the rows in that order.
  @readonly
  entity TaskQueueItems     as
    projection on pt.TaskQueueItem {
      *,
      @Common.Label: '{i18n>TaskQueueItem.tier}'
      virtual null as tier            : Integer,

      @Common.Label: '{i18n>TaskQueueItem.blockerStepCode}'
      virtual null as blockerStepCode : String(30),

      @Common.Label: '{i18n>TaskQueueItem.taskStatus}'
      taskStatus                      : Association to pt.TaskStatus
                                          on taskStatus.code = $self.statusCode
    };

  // The completer is read from the stage's latest completion event, never
  // stored on the Task.
  @readonly
  entity CompletedTaskItems as
    projection on pt.CompletedTaskItem {
      *,
      @Common.Label: '{i18n>CompletedTaskItem.completedBy}'
      virtual null as completedBy : String(30)
    };

  // The one-call read surface: the registers arrive as bindable collections.
  @readonly
  entity ProjectView        as
    projection on pt.Workspace {
      ID,
      slug,
      name,
      currentFocus,
      initiatives,
      defects,
      decisions,
      activities,
      taskQueue,
      recentCompletions,

      @Common.Label: '{i18n>ProjectView.stories}'
      stories                                            : Association to many Milestones
                                                             on stories.workspaceId = $self.ID,

      @Common.Label: '{i18n>ProjectView.health}'
      virtual null as health                             : String(30),

      @Common.Label: '{i18n>ProjectView.healthCriticality}'
      virtual null as healthCriticality                  : Integer,

      @Common.Label: '{i18n>ProjectView.healthSummary}'
      virtual null as healthSummary                      : String(200),

      @Common.Label: '{i18n>ProjectView.healthReasons}'
      virtual healthReasons                              : many HealthReasonItem,

      @Common.Label: '{i18n>ProjectView.healthReasonsText}'
      virtual null as healthReasonsText                  : LargeString,

      @Common.Label: '{i18n>ProjectView.currentInitiativeID}'
      virtual null as currentInitiativeID                : UUID,

      @Common.Label: '{i18n>ProjectView.currentInitiativeName}'
      virtual null as currentInitiativeName              : String(60),

      @Common.Label: '{i18n>ProjectView.currentInitiativeStatus}'
      virtual null as currentInitiativeStatus            : String(30),

      @Common.Label: '{i18n>ProjectView.currentInitiativeStatusCriticality}'
      virtual null as currentInitiativeStatusCriticality : Integer,

      @Common.Label: '{i18n>ProjectView.currentInitiativeIncompleteStories}'
      virtual currentInitiativeIncompleteStories         : many String(61),

      @Common.Label: '{i18n>ProjectView.priorSprintOpenWork}'
      virtual priorSprintOpenWork                        : many PriorSprintOpenItem,

      @Common.Label: '{i18n>ProjectView.currentFocusChangedAt}'
      virtual null as currentFocusChangedAt              : DateTime,

      @Common.Label: '{i18n>ProjectView.nextActionStory}'
      virtual null as nextActionStory                    : String(61),

      @Common.Label: '{i18n>ProjectView.nextActionStepCode}'
      virtual null as nextActionStepCode                 : String(30),

      @Common.Label: '{i18n>ProjectView.nextActionLabel}'
      virtual null as nextActionLabel                    : String(60),

      @Common.Label: '{i18n>ProjectView.nextActionDescription}'
      virtual null as nextActionDescription              : String(200),

      @Common.Label: '{i18n>ProjectView.nextActionKind}'
      virtual null as nextActionKind                     : String(30),

      @Common.Label: '{i18n>ProjectView.nextActionKindCriticality}'
      virtual null as nextActionKindCriticality          : Integer,

      @Common.Label: '{i18n>ProjectView.nextActionDriver}'
      virtual null as nextActionDriver                   : String(30),

      @Common.Label: '{i18n>ProjectView.nextActionRequiresHuman}'
      virtual null as nextActionRequiresHuman            : Boolean,

      @Common.Label: '{i18n>ProjectView.nextActionStatus}'
      virtual null as nextActionStatus                   : String(30),

      @Common.Label: '{i18n>ProjectView.nextActionStatusText}'
      virtual null as nextActionStatusText               : String(60),

      @Common.Label: '{i18n>ProjectView.nextActionStatusCriticality}'
      virtual null as nextActionStatusCriticality        : Integer,

      @Common.Label: '{i18n>ProjectView.nextActionTier}'
      virtual null as nextActionTier                     : Integer,

      @Common.Label: '{i18n>ProjectView.gateTotal}'
      virtual null as gateTotal                          : Integer,

      @Common.Label: '{i18n>ProjectView.gatePassed}'
      virtual null as gatePassed                         : Integer,

      @Common.Label: '{i18n>ProjectView.gateFailed}'
      virtual null as gateFailed                         : Integer,

      @Common.Label: '{i18n>ProjectView.gateLinesPct}'
      virtual null as gateLinesPct                       : Decimal(5, 2),

      @Common.Label: '{i18n>ProjectView.gateBranchesPct}'
      virtual null as gateBranchesPct                    : Decimal(5, 2),

      @Common.Label: '{i18n>ProjectView.gateExecutedAt}'
      virtual null as gateExecutedAt                     : DateTime,

      @Common.Label: '{i18n>ProjectView.gateInitiativeName}'
      virtual null as gateInitiativeName                 : String(60)
    };
}
