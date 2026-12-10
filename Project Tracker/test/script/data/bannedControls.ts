import { PROBE_FRAGMENT_PATH, PROBE_VIEW_PATH } from "./bannedControlsRegister.js";

/** The npm script that runs the banned-controls linter. */
export const BANNED_CONTROLS_SCRIPT = "lint:banned-controls";

/** The shared linter the script must call. */
export const BANNED_CONTROLS_LINTER = "lintBannedControls.ts";

/** The shared linter that checks enforcement claims against a module's scripts. */
export const DOC_CLAIMS_LINTER = "lintDocClaims.ts";

/** The shared standards file the carve-out bullet lives in. */
export const CODING_STANDARDS_FILE = "CODING_STANDARDS.md";

/** The step the module's lint chain runs it with. */
export const BANNED_CONTROLS_CHAIN_STEP = "npm run lint:banned-controls";

/** The control whose remedy the story corrects. */
export const OBJECT_STATUS_CONTROL = "sap.m.ObjectStatus";

/** The remedy that no longer exists at the pinned runtime. */
export const RETIRED_STATUS_REMEDY = "use macros:Status";

/** The four controls a dialog holds in the carve-out's worked example: a field, a form, a table, a status. */
export const DIALOG_EXAMPLE_CONTROLS = [
  "sap.m.Input",
  "sap.m.ObjectStatus",
  "sap.m.Table",
  "sap.ui.layout.form.SimpleForm",
] as const;

/** A fragment whose dialog holds an input, a form, a table and a status. */
export const DIALOG_FRAGMENT = {
  RELATIVE_PATH: PROBE_FRAGMENT_PATH,
  TEXT: [
    '<core:FragmentDefinition xmlns:core="sap.ui.core" xmlns="sap.m" xmlns:form="sap.ui.layout.form">',
    '    <Dialog title="{i18n>probeTitle}">',
    '        <Input value="{ui>/name}" />',
    '        <form:SimpleForm editable="true" />',
    '        <Table items="{ui>/rows}" />',
    '        <ObjectStatus text="{ui>/state}" />',
    "    </Dialog>",
    "</core:FragmentDefinition>",
  ].join("\n"),
} as const;

/** The same four controls straight on a page, with no dialog around them. */
export const PAGE_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m" xmlns:form="sap.ui.layout.form">',
    '    <Input value="{ui>/name}" />',
    '    <form:SimpleForm editable="true" />',
    '    <Table items="{ui>/rows}" />',
    '    <ObjectStatus text="{ui>/state}" />',
    "</mvc:View>",
  ].join("\n"),
} as const;

/** The line each PAGE_VIEW control opens on, as the linter must print it. */
export const PAGE_VIEW_LINES = {
  "sap.m.Input": 2,
  "sap.m.ObjectStatus": 5,
  "sap.m.Table": 4,
  "sap.ui.layout.form.SimpleForm": 3,
} as const;

/** A blank line and a tag whose attributes span three lines, so only a true newline count lands the table right. */
export const MULTILINE_PAGE_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m">',
    "",
    '    <VBox id="idProbeVBox"',
    '        class="sapUiSmallMargin"',
    '        width="100%">',
    '        <Table items="{ui>/rows}" />',
    "    </VBox>",
    "</mvc:View>",
  ].join("\n"),
} as const;

/** The line MULTILINE_PAGE_VIEW's table opens on, as the linter must print it. */
export const MULTILINE_PAGE_VIEW_LINES = { "sap.m.Table": 6 } as const;

/** What a page still reports once a dialog has closed: everything after it, never what it held. */
export const DIALOG_THEN_PAGE_CONTROLS = ["sap.m.Input", "sap.m.ObjectStatus", "sap.m.Table"] as const;

/** A closed dialog, then banned controls on the page, then a self-closing dialog that wraps nothing. */
export const DIALOG_THEN_PAGE_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m">',
    '    <Dialog title="{i18n>probeTitle}">',
    '        <Input value="{ui>/name}" />',
    "    </Dialog>",
    '    <Table items="{ui>/rows}" />',
    '    <Input value="{ui>/other}" />',
    '    <Dialog id="idProbeDialog" />',
    '    <ObjectStatus text="{ui>/state}" />',
    "</mvc:View>",
  ].join("\n"),
} as const;

/** What a page with a commented-out dialog still reports: only its live table. */
export const COMMENTED_DIALOG_CONTROLS = ["sap.m.Table"] as const;

/** A commented-out dialog and input above a live table, none of which a comment may open or report. */
export const COMMENTED_DIALOG_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m">',
    "    <!-- <Dialog> -->",
    '    <!-- <Input value="{ui>/old}" /> -->',
    '    <Table items="{ui>/rows}" />',
    "</mvc:View>",
  ].join("\n"),
} as const;

/** Every control the linter bans, by the qualified name it prints. */
export const EVERY_BANNED_CONTROL = [
  "sap.m.CheckBox",
  "sap.m.ComboBox",
  "sap.m.DatePicker",
  "sap.m.DateTimePicker",
  "sap.m.GenericTile",
  "sap.m.Input",
  "sap.m.List",
  "sap.m.MultiComboBox",
  "sap.m.NumericContent",
  "sap.m.ObjectAttribute",
  "sap.m.ObjectIdentifier",
  "sap.m.ObjectNumber",
  "sap.m.ObjectStatus",
  "sap.m.Select",
  "sap.m.StepInput",
  "sap.m.Switch",
  "sap.m.Table",
  "sap.m.TextArea",
  "sap.ui.layout.form.Form",
  "sap.ui.layout.form.SimpleForm",
  "sap.ui.table.Table",
  "sap.ui.table.TreeTable",
] as const;

/** One tag per banned control, under the prefixes the documents below bind. */
const EVERY_BANNED_TAG = [
  "        <m:CheckBox />",
  "        <m:ComboBox />",
  "        <m:DatePicker />",
  "        <m:DateTimePicker />",
  "        <m:GenericTile />",
  "        <m:Input />",
  "        <m:List />",
  "        <m:MultiComboBox />",
  "        <m:NumericContent />",
  "        <m:ObjectAttribute />",
  "        <m:ObjectIdentifier />",
  "        <m:ObjectNumber />",
  "        <m:ObjectStatus />",
  "        <m:Select />",
  "        <m:StepInput />",
  "        <m:Switch />",
  "        <m:Table />",
  "        <m:TextArea />",
  "        <lf:Form />",
  "        <lf:SimpleForm />",
  "        <grid:Table />",
  "        <grid:TreeTable />",
];

/** The namespaces bound under non-default prefixes, so the dialog is resolved through its prefix. */
const PREFIXED_NAMESPACES =
  'xmlns="sap.ui.core" xmlns:m="sap.m" xmlns:lf="sap.ui.layout.form" xmlns:grid="sap.ui.table"';

/** A fragment whose prefixed sap.m dialog holds one of every banned control. */
export const PREFIXED_DIALOG_FRAGMENT = {
  RELATIVE_PATH: PROBE_FRAGMENT_PATH,
  TEXT: [
    `<FragmentDefinition ${PREFIXED_NAMESPACES}>`,
    "    <m:Dialog>",
    ...EVERY_BANNED_TAG,
    "    </m:Dialog>",
    "</FragmentDefinition>",
  ].join("\n"),
} as const;

/** The same tags in a panel, proving the fixture names every control the dialog then hides. */
export const PREFIXED_PANEL_FRAGMENT = {
  RELATIVE_PATH: PROBE_FRAGMENT_PATH,
  TEXT: [
    `<FragmentDefinition ${PREFIXED_NAMESPACES}>`,
    "    <m:Panel>",
    ...EVERY_BANNED_TAG,
    "    </m:Panel>",
    "</FragmentDefinition>",
  ].join("\n"),
} as const;

/** The display control a custom column may still not hand-build. */
export const CUSTOM_COLUMN_DISPLAY_CONTROL = "sap.m.ObjectStatus";

/** A macros table whose custom column holds the five inputs and one status. */
export const CUSTOM_COLUMN_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m" xmlns:macros="sap.fe.macros" xmlns:mtable="sap.fe.macros.table">',
    '    <macros:Table id="idProbeTable" metaPath="@com.sap.vocabularies.UI.v1.LineItem">',
    "        <macros:columns>",
    '            <mtable:Column key="probe" header="{i18n>probeHeader}">',
    '                <Switch state="{active}" />',
    '                <ComboBox selectedKey="{kind}" />',
    '                <Select selectedKey="{kind}" />',
    '                <Input value="{name}" />',
    '                <CheckBox selected="{done}" />',
    '                <ObjectStatus text="{state}" />',
    "            </mtable:Column>",
    "        </macros:columns>",
    "    </macros:Table>",
    "</mvc:View>",
  ].join("\n"),
} as const;

/** What a page still reports once a custom column has closed. */
export const CUSTOM_COLUMN_THEN_PAGE_CONTROLS = ["sap.m.Switch"] as const;

/** A macros table whose custom column holds a switch, then a second switch on the page after it. */
export const CUSTOM_COLUMN_THEN_PAGE_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m" xmlns:macros="sap.fe.macros" xmlns:mtable="sap.fe.macros.table">',
    '    <macros:Table id="idProbeTable" metaPath="@com.sap.vocabularies.UI.v1.LineItem">',
    "        <macros:columns>",
    '            <mtable:Column key="probe" header="{i18n>probeHeader}">',
    '                <Switch state="{active}" />',
    "            </mtable:Column>",
    "        </macros:columns>",
    "    </macros:Table>",
    '    <Switch state="{ui>/active}" />',
    "</mvc:View>",
  ].join("\n"),
} as const;

/** What the linter must still report when the inputs sit outside a custom column. */
export const LOOSE_INPUT_CONTROLS = ["sap.m.Input", "sap.m.Switch", "sap.m.Table"] as const;

/** A switch on the page and an input in a hand-built table row, neither in a custom column. */
export const LOOSE_INPUT_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m">',
    '    <Switch state="{ui>/active}" />',
    '    <Table items="{/rows}">',
    "        <columns>",
    '            <Column><Text text="{i18n>nameHeader}" /></Column>',
    "        </columns>",
    "        <items>",
    "            <ColumnListItem>",
    '                <cells><Input value="{name}" /></cells>',
    "            </ColumnListItem>",
    "        </items>",
    "    </Table>",
    "</mvc:View>",
  ].join("\n"),
} as const;

/** What a hand-built table's select-all column still reports: its checkbox and the table. */
export const SAP_M_COLUMN_CONTROLS = ["sap.m.CheckBox", "sap.m.Table"] as const;

/** A hand-built table whose own sap.m column header holds a checkbox, outside any macros column. */
export const SAP_M_COLUMN_VIEW = {
  RELATIVE_PATH: PROBE_VIEW_PATH,
  TEXT: [
    '<mvc:View xmlns:mvc="sap.ui.core.mvc" xmlns="sap.m">',
    '    <Table items="{/rows}">',
    "        <columns>",
    "            <Column>",
    '                <CheckBox selected="{ui>/all}" />',
    "            </Column>",
    "        </columns>",
    "    </Table>",
    "</mvc:View>",
  ].join("\n"),
} as const;

/** The table a value import creates. */
export const VALUE_IMPORT_CONTROL = "sap.m.Table";

/** App code that imports the table module as a value. */
export const VALUE_IMPORT_SOURCE = {
  RELATIVE_PATH: ["app", "probe", "webapp", "model", "ProbeRows.ts"],
  TEXT: ['import Table from "sap/m/Table";', "", "export default Table;", ""].join("\n"),
} as const;

/** The one control a dialog-building TypeScript file still reports. */
export const DIALOG_SOURCE_CONTROL = "sap.m.Input";

/** App code that builds a dialog with a value-imported input and a type-only status. */
export const DIALOG_SOURCE = {
  RELATIVE_PATH: ["app", "probe", "webapp", "model", "ProbeDialog.ts"],
  TEXT: [
    'import Dialog from "sap/m/Dialog";',
    'import Input from "sap/m/Input";',
    'import type ObjectStatus from "sap/m/ObjectStatus";',
    "",
    "export default { Dialog, Input } as { Dialog: unknown; Input: unknown; status?: ObjectStatus };",
    "",
  ].join("\n"),
} as const;

/** A test page object that names the table type as a value, which the test-tree exemption keeps. */
export const TEST_TREE_SOURCE = {
  RELATIVE_PATH: ["app", "probe", "webapp", "test", "integration", "pages", "Probe.ts"],
  TEXT: ['import Table from "sap/m/Table";', "", "export default Table;", ""].join("\n"),
} as const;
