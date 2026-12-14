import type { LookupList } from "../support/types";

/** The id suffix FE gives a list's Create action. */
export const JOURNEY_PAGE = {
  CREATE_ACTION_SUFFIX: "::StandardAction::Create",
} as const;

/** An editable lookup already routed: the control that proves the harness reaches a list. */
export const REDEMPTION_TYPES: LookupList = {
  shellRoute: "/index.html#/RedemptionTypesList",
  tableId:
    "com.financialplanner.adminmasterdata::RedemptionTypesList--fe::table::RedemptionTypes::LineItem",
  columns: ["Name"],
  seededName: "Flight",
};

/** The view-only lookups the spec places in the admin Lookups group. */
export const VIEW_ONLY_LOOKUPS = {
  ALERT_TYPES: {
    shellRoute: "/index.html#/AlertTypesList",
    tableId:
      "com.financialplanner.adminmasterdata::AlertTypesList--fe::table::AlertTypes::LineItem",
    columns: ["Name"],
    seededName: "MSR Deadline",
  },
  ALERT_SEVERITIES: {
    shellRoute: "/index.html#/AlertSeveritiesList",
    tableId:
      "com.financialplanner.adminmasterdata::AlertSeveritiesList--fe::table::AlertSeverities::LineItem",
    columns: ["Name"],
    seededName: "Critical",
  },
  PATTERN_SOURCES: {
    shellRoute: "/index.html#/PatternSourcesList",
    tableId:
      "com.financialplanner.adminmasterdata::PatternSourcesList--fe::table::PatternSources::LineItem",
    columns: ["Name"],
    seededName: "Learned",
  },
  CONFIDENCE_LEVELS: {
    shellRoute: "/index.html#/ConfidenceLevelsList",
    tableId:
      "com.financialplanner.adminmasterdata::ConfidenceLevelsList--fe::table::ConfidenceLevels::LineItem",
    columns: ["Name"],
    seededName: "Medium",
  },
} as const satisfies Record<string, LookupList>;
