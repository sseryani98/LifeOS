/**
 * The one expanded read the page sent before it moved to a read per table,
 * frozen here. It stays a valid read of the chain, and a chain fact asserted
 * through it is a fact about the service, not about the page's requests.
 */
export const CHAIN_EXPAND_QUERY =
  "?$select=ID,slug,nextActionStory&$expand=" +
  "initiatives($select=ID,name,position;$orderby=position;" +
  "$expand=milestones($select=ID,storyId,fricewType_code,description,shipsUi,position;$orderby=position;" +
  "$expand=tasks($select=ID,step_code,kind_code,position,status_code,startedAt,completedAt;$orderby=position;" +
  "$expand=step($select=code,name,description,driver)," +
  "subtasks($select=ID,step_code,position,status_code;$orderby=position;" +
  "$expand=step($select=code,name,description)))))," +
  "defects($expand=initiative($select=ID,name),milestone($select=ID,storyId))," +
  "decisions($select=ID,decision,rationale,decidedAt;$expand=initiative($select=ID,name),milestone($select=ID,storyId))," +
  "activities($select=ID,kind_code,actor_code,target,payload,occurredAt;$expand=actor($select=code,kind_code))";

/** The navigation each register table reads, off the project view's row. */
export const REGISTER_NAV = {
  DEFECTS: "defects",
  DECISIONS: "decisions",
  ACTIVITIES: "activities",
} as const;

/**
 * The columns and links each register read carries besides its sort. No
 * `$orderby` here: the sort is the table's declared default.
 */
export const REGISTER_READ_OPTIONS = {
  DEFECTS: "$expand=initiative($select=ID,name),milestone($select=ID,storyId)",
  DECISIONS:
    "$select=ID,decision,rationale,decidedAt&$expand=initiative($select=ID,name),milestone($select=ID,storyId)",
  ACTIVITIES:
    "$select=ID,kind_code,actor_code,target,payload,occurredAt&$expand=actor($select=code,kind_code)",
} as const;

/** The view's own columns a register read needs beside its rows. */
export const REGISTER_CONTEXT_SELECT = "?$select=ID,slug";

/**
 * Columns the page never selects. For facts about the store only, never an
 * order: that is the page's.
 */
export const STORED_COLUMNS_EXPAND =
  "?$expand=initiatives($expand=milestones($expand=tasks($expand=step,subtasks($expand=step)))),defects,decisions,activities";
