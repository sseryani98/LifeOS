/** Where a module keeps its banned-control approvals, under the folder the linter roots at. */
export const REGISTER_PATH = ["design", "BANNED_CONTROL_APPROVALS.json"] as const;

/** The register's file name, which a problem line may carry without naming any problem. */
export const REGISTER_FILE_NAME = REGISTER_PATH[1];

/** Where a probe tree's page view sits. */
export const PROBE_VIEW_PATH = ["app", "probe", "webapp", "view", "Probe.view.xml"] as const;
const OTHER_VIEW_PATH = ["app", "probe", "webapp", "view", "Other.view.xml"] as const;

/** Where a probe tree's dialog fragment sits. */
export const PROBE_FRAGMENT_PATH = [
  "app",
  "probe",
  "webapp",
  "view",
  "Probe.fragment.xml",
] as const;
const OUTSIDE_APP_PATH = ["ui", "Probe.view.xml"] as const;

/** The probe view as a register entry names it. */
export const PROBE_VIEW_FILE = PROBE_VIEW_PATH.join("/");

/** The second view as a register entry names it. */
export const OTHER_VIEW_FILE = OTHER_VIEW_PATH.join("/");

/** The dialog fragment as a register entry names it. */
export const PROBE_FRAGMENT_FILE = PROBE_FRAGMENT_PATH.join("/");

/** A view outside app/, which the linter never scans. */
export const OUTSIDE_APP_FILE = OUTSIDE_APP_PATH.join("/");

/** A view no tree holds. */
export const MISSING_VIEW_FILE = "app/probe/webapp/view/Missing.view.xml";

/** The controls the register fixtures approve or leave bare. */
export const CONTROL = {
  TABLE: "sap.m.Table",
  LIST: "sap.m.List",
  STATUS: "sap.m.ObjectStatus",
  INPUT: "sap.m.Input",
  SWITCH: "sap.m.Switch",
} as const;

const PAGE_OPEN = '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m">';
const PAGE_CLOSE = "</mvc:View>";

/** A view holding one hand-built table on the page. */
export const TABLE_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [PAGE_OPEN, '    <Table items="{/rows}" />', PAGE_CLOSE].join("\n"),
} as const;

/** The same view with a status beside the table. */
export const TABLE_AND_STATUS_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    PAGE_OPEN,
    '    <Table items="{/rows}" />',
    '    <ObjectStatus text="{state}" />',
    PAGE_CLOSE,
  ].join("\n"),
} as const;

/** A view holding two tables and a status, three findings for two approved controls. */
export const TWO_TABLES_AND_STATUS_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    PAGE_OPEN,
    '    <Table items="{/rows}" />',
    '    <Table items="{/others}" />',
    '    <ObjectStatus text="{state}" />',
    PAGE_CLOSE,
  ].join("\n"),
} as const;

/** A second view holding one list. */
export const LIST_OTHER_VIEW = {
  RELATIVE_PATH: OTHER_VIEW_PATH,
  TEXT: [PAGE_OPEN, '    <List items="{/rows}" />', PAGE_CLOSE].join("\n"),
} as const;

/** A second view holding one table, which no entry names. */
export const TABLE_OTHER_VIEW = {
  RELATIVE_PATH: OTHER_VIEW_PATH,
  TEXT: [PAGE_OPEN, '    <Table items="{/rows}" />', PAGE_CLOSE].join("\n"),
} as const;

/** A view with nothing banned in it. */
export const CLEAN_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [PAGE_OPEN, '    <Text text="{i18n>probeText}" />', PAGE_CLOSE].join("\n"),
} as const;

/** A fragment whose dialog holds an input, which the dialog carve-out already allows. */
export const DIALOG_INPUT_FRAGMENT = {
  RELATIVE_PATH: PROBE_FRAGMENT_PATH,
  TEXT: [
    '<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m">',
    "    <Dialog>",
    '        <Input value="{ui>/name}" />',
    "    </Dialog>",
    "</core:FragmentDefinition>",
  ].join("\n"),
} as const;

/** A macros table whose custom column holds a switch, which the column carve-out already allows. */
export const CUSTOM_COLUMN_SWITCH_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m" xmlns:macros="sap.fe.macros" xmlns:mtable="sap.fe.macros.table">',
    '    <macros:Table id="idProbeTable" metaPath="@com.sap.vocabularies.UI.v1.LineItem">',
    "        <macros:columns>",
    '            <mtable:Column key="active" header="{i18n>activeHeader}">',
    '                <Switch state="{active}" />',
    "            </mtable:Column>",
    "        </macros:columns>",
    "    </macros:Table>",
    PAGE_CLOSE,
  ].join("\n"),
} as const;

/** A table in a view outside app/, so no finding can ever match it. */
export const OUTSIDE_APP_TABLE_VIEW = {
  RELATIVE_PATH: OUTSIDE_APP_PATH,
  TEXT: TABLE_VIEW.TEXT,
} as const;

/** The approval every register fixture starts from: the probe view's table. */
export const TABLE_APPROVAL = {
  file: PROBE_VIEW_FILE,
  controls: [CONTROL.TABLE],
  reason: "Probe needs a grid no building block renders.",
  approvedOn: "2026-12-10",
  decision: "D-295",
} as const;

/** A register approving the probe view's table. */
export const TABLE_REGISTER = { approvals: [TABLE_APPROVAL] } as const;

/** A register with no approvals, which must read the same as no register. */
export const EMPTY_REGISTER = { approvals: [] } as const;

/** Two entries: the probe view's tables and status, and the second view's list. */
export const TWO_ENTRY_REGISTER = {
  approvals: [
    { ...TABLE_APPROVAL, controls: [CONTROL.TABLE, CONTROL.STATUS] },
    { ...TABLE_APPROVAL, file: OTHER_VIEW_FILE, controls: [CONTROL.LIST] },
  ],
} as const;

/** An entry approving a status the probe view does not hold, beside the table it does. */
export const ABSENT_CONTROL_REGISTER = {
  approvals: [{ ...TABLE_APPROVAL, controls: [CONTROL.TABLE, CONTROL.STATUS] }],
} as const;

/** An entry approving the input a dialog already may hold. */
export const DIALOG_INPUT_REGISTER = {
  approvals: [{ ...TABLE_APPROVAL, file: PROBE_FRAGMENT_FILE, controls: [CONTROL.INPUT] }],
} as const;

/** An entry approving the switch a custom column already may hold. */
export const CUSTOM_COLUMN_SWITCH_REGISTER = {
  approvals: [{ ...TABLE_APPROVAL, controls: [CONTROL.SWITCH] }],
} as const;

/** An entry naming a file outside app/, which the linter never scans. */
export const OUTSIDE_APP_REGISTER = {
  approvals: [{ ...TABLE_APPROVAL, file: OUTSIDE_APP_FILE }],
} as const;

/** One entry breaking two field rules at once, each owed its own line. */
export const TWO_PROBLEM_REGISTER = {
  approvals: [{ ...TABLE_APPROVAL, reason: "", decision: "D295" }],
} as const;

/** One malformed register: what it holds, the words a line must name, and the entry file it must carry. */
export interface MalformedRegister {
  CASE: string;
  REGISTER: unknown;
  NAMES: readonly string[];
  FILE?: string;
}

const ENTRY_FIELDS = ["file", "controls", "reason", "approvedOn", "decision"] as const;

const EMPTY_FIELD_VALUES: Record<(typeof ENTRY_FIELDS)[number], unknown> = {
  file: "",
  controls: [],
  reason: "",
  approvedOn: "",
  decision: "",
};

const MISSING_FIELD_REGISTERS: MalformedRegister[] = ENTRY_FIELDS.map(field => ({
  CASE: `entry missing ${field}`,
  REGISTER: {
    approvals: [
      Object.fromEntries(Object.entries(TABLE_APPROVAL).filter(([key]) => key !== field)),
    ],
  },
  NAMES: [field],
  FILE: field === "file" ? undefined : PROBE_VIEW_FILE,
}));

const EMPTY_FIELD_REGISTERS: MalformedRegister[] = ENTRY_FIELDS.map(field => ({
  CASE: `entry with an empty ${field}`,
  REGISTER: { approvals: [{ ...TABLE_APPROVAL, [field]: EMPTY_FIELD_VALUES[field] }] },
  NAMES: [field],
  FILE: field === "file" ? undefined : PROBE_VIEW_FILE,
}));

/** Every register defect the linter must refuse, one per run, each against the approved-table tree. */
export const MALFORMED_REGISTERS: readonly MalformedRegister[] = [
  { CASE: "invalid JSON", REGISTER: '{ "approvals": [ ', NAMES: ["JSON", "parse"] },
  {
    CASE: "top level without approvals",
    REGISTER: { entries: [TABLE_APPROVAL] },
    NAMES: ["approvals", "top level", "top-level"],
  },
  {
    CASE: "top level that is an array",
    REGISTER: [TABLE_APPROVAL],
    NAMES: ["approvals", "top level", "top-level"],
  },
  ...MISSING_FIELD_REGISTERS,
  ...EMPTY_FIELD_REGISTERS,
  {
    CASE: "approvedOn that is not YYYY-MM-DD",
    REGISTER: { approvals: [{ ...TABLE_APPROVAL, approvedOn: "2026/12/10" }] },
    NAMES: ["approvedOn", "2026/12/10"],
    FILE: PROBE_VIEW_FILE,
  },
  {
    CASE: "approvedOn that is not a calendar date",
    REGISTER: { approvals: [{ ...TABLE_APPROVAL, approvedOn: "2026-02-30" }] },
    NAMES: ["approvedOn", "2026-02-30"],
    FILE: PROBE_VIEW_FILE,
  },
  {
    CASE: "decision that is not D-<digits>",
    REGISTER: { approvals: [{ ...TABLE_APPROVAL, decision: "D295" }] },
    NAMES: ["decision", "D295"],
    FILE: PROBE_VIEW_FILE,
  },
  {
    CASE: "file that does not exist",
    REGISTER: { approvals: [{ ...TABLE_APPROVAL, file: MISSING_VIEW_FILE }] },
    NAMES: [MISSING_VIEW_FILE],
  },
  {
    CASE: "file two entries both name",
    REGISTER: { approvals: [TABLE_APPROVAL, TABLE_APPROVAL] },
    NAMES: [PROBE_VIEW_FILE],
  },
];

/** The words the two-problem entry's lines must name, one line each. */
export const TWO_PROBLEM_NAMES = ["reason", "decision"] as const;
