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
    inProgress: "statusInProgress",
    notStarted: "statusNotStarted",
  } as Record<string, string>,
  STATE: { inProgress: "Information" } as Record<string, string>,
  ICON: {
    inProgress: "sap-icon://process",
    notStarted: "sap-icon://pending",
  } as Record<string, string>,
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
 * The header's three writes, as deferred operation paths bound below a row.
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
  STATE: { Active: "Information", Complete: "Success" } as Record<string, string>,
  ICON: {
    Active: "sap-icon://play",
    Complete: "sap-icon://accept",
  } as Record<string, string>,
} as const;

/** The gate tile's figure colours: a run with failures is the gate failing. */
export const GATE_COLOR = {
  GOOD: "Good",
  ERROR: "Error",
} as const;

/** The header form's two dialogs, the model their inputs bind to, and what each opens with. */
export const HEADER_FORM = {
  MODEL: "form",
  NARRATIVE_FRAGMENT: "com.lifeos.projecttracker.projectview.view.NarrativeEntryDialog",
  COMPLETION_FRAGMENT: "com.lifeos.projecttracker.projectview.view.CompleteInitiativeDialog",
  DIALOG_IDS: ["idAddNarrativeEntryDialog", "idCompleteSprintDialog"],
  NARRATIVE_DEFAULTS: { kind: "statusUpdate", text: "" },
  COMPLETION_DEFAULTS: { mergeCommit: "", tag: "" },
} as const;
