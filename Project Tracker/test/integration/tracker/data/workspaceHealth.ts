import { DEFECT_INPUT } from "../../../shared/data/world.js";
import { SEVERITY } from "../../../shared/data/workspaceHeader.js";

import { FULL_CHAIN_SCRIPT, type ChainScriptStep } from "./chainScripts.js";

/** A by-key read's expansion: every sprint and its stories, so each node's band can be asserted. */
export const HEADER_EXPAND = "?$expand=initiatives($expand=milestones)";

/** The one derived scalar that is never empty: a node with no adverse signal is Healthy, not null. */
export const ALWAYS_ANSWERED_SCALAR = "health";

/** The bound actions the header form calls, by their qualified OData names. */
export const HEADER_ACTION = {
  SAVE_FOCUS: "TrackerService.saveFocus",
  ADD_NARRATIVE_ENTRY: "TrackerService.addNarrativeEntry",
  COMPLETE: "TrackerService.complete",
} as const;

/** The response header CAP carries a success's warnings in. */
export const WARNINGS_HEADER = "sap-messages";

/**
 * The seven Defects the register seed leaves Open, all on the Active sprint, in
 * log order. The store keeps no log identifier, so each is recognisable by the
 * title the load derives from its description (generated, not transcribed).
 */
export const SEEDED_OPEN_DEFECTS = [
  {
    logId: "D-021",
    severity: SEVERITY.MEDIUM,
    title: "FRM-001 list has 8 columns where SPEC-02 §4.3 specifies 11",
  },
  {
    logId: "D-022",
    severity: SEVERITY.MEDIUM,
    title: "FRM-001 opens with no default filter",
  },
  {
    logId: "D-023",
    severity: SEVERITY.LOW,
    title: "FRM-001 object-page header title is rawDescription",
  },
  {
    logId: "D-024",
    severity: SEVERITY.MEDIUM,
    title:
      "FRM-001 object-page Suggestions section (SPEC-02 §4.3 Section 3, BR-27) should show the matched pattern, confidence and alternatives",
  },
  {
    logId: "D-025",
    severity: SEVERITY.LOW,
    title: "FRM-001 Purchase Type dropdown is a flat ValueListWithFixedValues",
  },
  {
    logId: "D-026",
    severity: SEVERITY.MEDIUM,
    title: "FRM-001 on-the-fly vendor creation is unbuilt",
  },
  {
    logId: "D-027",
    severity: SEVERITY.MEDIUM,
    title: "Vendor merge (SPEC-02 BR-28/29, FUT-014, D-122) is unbuilt",
  },
] as const;

/** The seeded Open Defects' count per severity, as the one-line summary states it. */
export const SEEDED_OPEN_BY_SEVERITY = {
  [SEVERITY.MEDIUM]: 5,
  [SEVERITY.LOW]: 2,
} as const;

/** A Defect severe enough to signal Struggling, for a story the suite names. */
export const CRITICAL_DEFECT_INPUT = {
  ...DEFECT_INPUT,
  severity: SEVERITY.CRITICAL,
  title: "Valuation engine double-counts transferred points",
} as const;

/** Its first stage started, and nothing after: the stage the stall fixture leaves In Progress. */
export const BUILD_STARTED_SCRIPT: ChainScriptStep[] = FULL_CHAIN_SCRIPT.slice(0, 1);

/** Build and code quality closed and test quality under way, through the verbs in position order. */
export const TEST_QUALITY_STARTED_SCRIPT: ChainScriptStep[] = FULL_CHAIN_SCRIPT.slice(0, 5);

/** When the live run executed: after the seeded run, so it is the most recent. */
export const LIVE_RUN_EXECUTED_AT = "2026-11-05T09:30:00.000Z";

/** When a re-run of the live gate executed: a day after the live run, so it supersedes it. */
export const RERUN_EXECUTED_AT = "2026-11-06T09:30:00.000Z";

/** A sprint read with its stories expanded, naming the band as a UI5 binding does: an unnamed virtual is never read. */
export const INITIATIVE_HEALTH_EXPAND =
  "?$select=ID,health&$expand=milestones($select=ID,health)";

/** A story read naming the band, as a UI5 binding does. */
export const MILESTONE_HEALTH_SELECT = "?$select=ID,health";

/** A live run with failures, which health must read. */
export const FAILING_RUN_METRICS = {
  total: 212,
  passed: 209,
  failed: 3,
  pending: 0,
  durationMs: 38_000,
  linesPct: 92.4,
  branchesPct: 84.1,
} as const;

/** A re-run with every test passing. */
export const PASSING_RUN_METRICS = {
  total: 212,
  passed: 212,
  failed: 0,
  pending: 0,
  durationMs: 37_000,
  linesPct: 92.6,
  branchesPct: 84.3,
} as const;

/** A live run with no failures and poor coverage, which health must not read. */
export const LOW_COVERAGE_RUN_METRICS = {
  total: 212,
  passed: 212,
  failed: 0,
  pending: 0,
  durationMs: 38_000,
  linesPct: 41.0,
  branchesPct: 33.5,
} as const;
