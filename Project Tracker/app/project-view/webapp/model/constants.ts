/** The project view's OData entry point, its page-level UI state, and the rows the header writes through. */
export const PROJECT_VIEW = {
  PATH: "/ProjectView",
  UI_MODEL: "ui",
  WORKSPACES_PATH: "/Workspaces",
  INITIATIVES_PATH: "/Initiatives",
  KEY: "ID",
  CURRENT_INITIATIVE_KEY: "currentInitiativeID",
  FOCUS: "currentFocus",
} as const;

/** How a stage status code renders: its i18n text key, value state and icon. */
export const TASK_STATUS = {
  TEXT_KEY: {
    complete: "statusComplete",
    inProgress: "statusInProgress",
    notStarted: "statusNotStarted",
  } as Record<string, string>,
  STATE: { complete: "Success", inProgress: "Information" } as Record<
    string,
    string
  >,
  ICON: {
    complete: "sap-icon://accept",
    inProgress: "sap-icon://process",
    notStarted: "sap-icon://pending",
  } as Record<string, string>,
} as const;

/** Keyed by actor kind: an agent and the migration both read as machine. */
export const ACTOR_ORIGIN = {
  HUMAN_KIND: "human",
  TEXT_KEY: { HUMAN: "actorHuman", MACHINE: "actorMachine" },
  STATE: { HUMAN: "Information", MACHINE: "None" },
  ICON: { HUMAN: "sap-icon://person-placeholder", MACHINE: "sap-icon://machine" },
} as const;

/** History direction Unknown, so a story pick adds no back step. */
export const CHAIN = {
  STORY_SEPARATOR: "/",
  STORY_PARAMETER: "story",
  QUERY_PARAMETER: "?query",
  HISTORY_DIRECTION: "Unknown",
  RATIONALE_NOT_RECORDED: "rationaleNotRecorded",
  MODEL: "chain",
  SECTION_ID: "idChainObjectPageSection",
  LAYOUT_ID: "idProjectViewObjectPageLayout",
  DEFAULTS: {
    page: null,
    stories: [],
    storyRef: null,
    milestone: null,
    failed: false,
  },
} as const;

/**
 * Registers carry no $orderby: the service sorts them, as project_view does.
 * No derived story status: a chainless story would derive a false Done.
 */
export const PAGE_READ = {
  PARAMETERS: {
    $select: "ID,slug,nextActionStory",
    $expand:
      "initiatives($select=ID,name,position;$orderby=position;" +
      "$expand=milestones($select=ID,storyId,fricewType_code,description,shipsUi,position;$orderby=position;" +
      "$expand=tasks($select=ID,step_code,kind_code,position,status_code,startedAt,completedAt;$orderby=position;" +
      "$expand=step($select=code,name,description,driver)," +
      "subtasks($select=ID,step_code,position,status_code;$orderby=position;" +
      "$expand=step($select=code,name,description))))),"
      + "defects($expand=initiative($select=ID,name),milestone($select=ID,storyId)),"
      + "decisions($select=ID,decision,rationale,decidedAt;$expand=initiative($select=ID,name),milestone($select=ID,storyId)),"
      + "activities($select=ID,kind_code,actor_code,target,payload,occurredAt;$expand=actor($select=code,kind_code))",
  },
} as const;

/** How a step kind code renders: its i18n text key, value state and icon. */
export const STEP_KIND = {
  TEXT_KEY: {
    Required: "kindRequired",
    Conditional: "kindConditional",
    Recommended: "kindRecommended",
  } as Record<string, string>,
  STATE: { Recommended: "Information" } as Record<string, string>,
  ICON: { Recommended: "sap-icon://hint" } as Record<string, string>,
} as const;

/** The i18n text key naming each next-action tier. */
export const TIER = {
  TEXT_KEY: {
    1: "tierResuming",
    2: "tierFresh",
    3: "tierOptionalOnly",
  } as Record<string, string>,
} as const;

/**
 * The header's writes, as deferred operation paths bound below a row.
 * They hang off the Workspace and the Initiative, never off the project view.
 */
export const HEADER_ACTION = {
  SAVE_FOCUS: "TrackerService.saveFocus(...)",
  ADD_NARRATIVE_ENTRY: "TrackerService.addNarrativeEntry(...)",
  COMPLETE: "TrackerService.complete(...)",
} as const;

/** How a health band renders: its i18n text key, value state and icon, and the reason walk's indent per depth. */
export const HEALTH_BAND = {
  INDENT: "    ",
  TEXT_KEY: {
    Healthy: "healthHealthy",
    NeedsAttention: "healthNeedsAttention",
    Struggling: "healthStruggling",
  } as Record<string, string>,
  STATE: {
    Healthy: "Success",
    NeedsAttention: "Warning",
    Struggling: "Error",
  } as Record<string, string>,
  ICON: {
    Healthy: "sap-icon://sys-enter-2",
    NeedsAttention: "sap-icon://alert",
    Struggling: "sap-icon://error",
  } as Record<string, string>,
} as const;

/** How a sprint status renders: its i18n text key, value state and icon. */
export const INITIATIVE_STATUS = {
  TEXT_KEY: {
    Active: "initiativeStatusActive",
    Complete: "initiativeStatusComplete",
  } as Record<string, string>,
  STATE: { Active: "Information", Complete: "Success" } as Record<
    string,
    string
  >,
  ICON: {
    Active: "sap-icon://play",
    Complete: "sap-icon://accept",
  } as Record<string, string>,
} as const;

export const DEFECT_SEVERITY = {
  TEXT_KEY: {
    Critical: "defectSeverityCritical",
    High: "defectSeverityHigh",
    Medium: "defectSeverityMedium",
    Low: "defectSeverityLow",
  } as Record<string, string>,
  STATE: {
    Critical: "Error",
    High: "Error",
    Medium: "Warning",
    Low: "Warning",
  } as Record<string, string>,
  ICON: {
    Critical: "sap-icon://error",
    High: "sap-icon://error",
    Medium: "sap-icon://alert",
    Low: "sap-icon://alert",
  } as Record<string, string>,
} as const;

/** Open takes Information: Error and Warning already belong to severity. */
export const DEFECT_STATUS = {
  TEXT_KEY: {
    Open: "defectStatusOpen",
    Closed: "defectStatusClosed",
  } as Record<string, string>,
  STATE: { Open: "Information", Closed: "None" } as Record<string, string>,
  ICON: {
    Open: "sap-icon://status-in-process",
    Closed: "sap-icon://decline",
  } as Record<string, string>,
} as const;

/** Same form as the planner's defect log, so old citations still match. */
export const DEFECT_NUMBER = {
  PREFIX: "D-",
  DIGITS: 3,
  PAD: "0",
} as const;

/** The gate tile's figure colours: a run with failures is the gate failing. */
export const GATE_COLOR = {
  GOOD: "Good",
  ERROR: "Error",
} as const;

/** The header form's two dialogs, the model their inputs bind to, and what each opens with. */
export const HEADER_FORM = {
  MODEL: "form",
  NARRATIVE_FRAGMENT:
    "com.lifeos.projecttracker.projectview.view.NarrativeEntryDialog",
  COMPLETION_FRAGMENT:
    "com.lifeos.projecttracker.projectview.view.CompleteInitiativeDialog",
  DIALOG_IDS: ["idAddNarrativeEntryDialog", "idCompleteSprintDialog"],
  NARRATIVE_DEFAULTS: { kind: "statusUpdate", text: "" },
  COMPLETION_DEFAULTS: { mergeCommit: "", tag: "" },
} as const;

/** The planning dialog's two writes, as deferred operation paths bound below a row. */
export const PLANNING_ACTION = {
  PLAN_SPRINT: "TrackerService.planSprint(...)",
  ADD_STORY: "TrackerService.addStory(...)",
} as const;

/**
 * The planning dialog: its fragment and model, its modes, the types whose
 * rows open with Ships UI ticked, and the page read its pre-fills come from.
 */
export const SPRINT_PLANNING = {
  MODEL: "planning",
  FRAGMENT: "com.lifeos.projecttracker.projectview.view.SprintPlanningDialog",
  DIALOG_ID: "idSprintPlanningDialog",
  MODE: { PLAN: "plan", STORY: "story" },
  ACTIVE_STATUS: "Active",
  BRANCH_PREFIX: "sprint/",
  SHIPS_UI_TYPES: ["Form", "Report"] as readonly string[],
  FIELD_LABELS: {
    name: "sprintName",
    branch: "sprintBranch",
    storyId: "storyId",
    fricewType: "storyType",
    description: "storyDescription",
    shipsUi: "storyShipsUi",
  } as Readonly<Record<string, string>>,
  REQUIRED_SPRINT_FIELDS: ["name", "branch"] as const,
  REQUIRED_ROW_FIELDS: [
    "storyId",
    "fricewType",
    "description",
    "shipsUi",
  ] as const,
  KEYS: {
    SPRINT_MISSING: "planningSprintMissing",
    ROW_MISSING: "planningRowMissing",
    FIELDS_MISSING: "planningFieldsMissing",
  },
  SOURCE_PARAMETERS: {
    $select: "ID,currentInitiativeID,currentInitiativeName,priorSprintOpenWork",
    $expand:
      "initiatives($select=ID,name,status_code;$orderby=position;$expand=milestones($select=ID,storyId))",
  },
} as const;
