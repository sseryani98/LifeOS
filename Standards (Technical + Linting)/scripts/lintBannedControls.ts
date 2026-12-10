import { readFileSync } from "fs";
import { join, relative } from "path";

import { collectFiles, reportViolations } from "./lib/lintWalk.js";

const ROOT_DIR = process.cwd();
const SOURCE_DIRS = [join(ROOT_DIR, "app")];

const TABLE = "use macros:Table, driven by @UI.LineItem";
const FIELD = "use macros:Field, driven by the property's annotations";
const FORM = "use macros:Form or macros:FormElement over a @UI.FieldGroup";
const KPI = "use macros:KPITag or macros:MicroChart over a @UI.DataPoint";

/**
 * Hand-built controls that have a building-block equivalent: a page
 * renders what the annotations declare, so a hand-built one drifts from the
 * model and loses FE's sort, filter, personalization and value help.
 */
const BANNED: Array<{ library: string; control: string; remedy: string }> = [
  { library: "sap.m", control: "Table", remedy: TABLE },
  { library: "sap.m", control: "List", remedy: TABLE },
  { library: "sap.ui.table", control: "Table", remedy: TABLE },
  {
    library: "sap.ui.table",
    control: "TreeTable",
    remedy: "use macros:TreeTable",
  },
  { library: "sap.m", control: "Input", remedy: FIELD },
  { library: "sap.m", control: "TextArea", remedy: FIELD },
  { library: "sap.m", control: "CheckBox", remedy: FIELD },
  { library: "sap.m", control: "Switch", remedy: FIELD },
  { library: "sap.m", control: "Select", remedy: FIELD },
  { library: "sap.m", control: "ComboBox", remedy: FIELD },
  { library: "sap.m", control: "MultiComboBox", remedy: FIELD },
  { library: "sap.m", control: "DatePicker", remedy: FIELD },
  { library: "sap.m", control: "DateTimePicker", remedy: FIELD },
  { library: "sap.m", control: "StepInput", remedy: FIELD },
  { library: "sap.m", control: "ObjectAttribute", remedy: FIELD },
  { library: "sap.m", control: "ObjectNumber", remedy: FIELD },
  { library: "sap.m", control: "ObjectIdentifier", remedy: FIELD },
  {
    library: "sap.m",
    control: "ObjectStatus",
    remedy:
      "use a Criticality DataField (table, form) or DataPoint (header macros:Field); macros:Status arrives at 1.143",
  },
  { library: "sap.ui.layout.form", control: "SimpleForm", remedy: FORM },
  { library: "sap.ui.layout.form", control: "Form", remedy: FORM },
  { library: "sap.m", control: "GenericTile", remedy: KPI },
  { library: "sap.m", control: "NumericContent", remedy: KPI },
];

/**
 * A macros or grid table renders an `sap.m.Table` inside it, so a test page object
 * may name the type to reach rows; only app source is held to the ban.
 */
const TEST_SEGMENT = /[\\/]test[\\/]/;

interface Violation {
  filePath: string;
  line: number;
  control: string;
  remedy: string;
}

/**
 * Maps every namespace prefix in the document to its library; the default
 * namespace maps under "". Prefixes are per-file, so `m:Table` is only a
 * violation where `m` is bound to `sap.m`.
 */
function readPrefixes(text: string): Map<string, string> {
  const prefixes = new Map<string, string>();
  for (const match of text.matchAll(
    /\sxmlns(?::(\w+))?\s*=\s*["']([^"']+)["']/g,
  )) {
    prefixes.set(match[1] ?? "", match[2]);
  }
  return prefixes;
}

/**
 * A dialog keeps hand-built fields and forms: FE's generated parameter dialog
 * cannot link two fields or show an error before submit. Tables stay banned
 * there too, since the missing sort, filter and personalization do not change.
 */
const DIALOG_EXEMPT = new Set([FIELD, FORM]);

function readDialogLines(
  lines: string[],
  prefixes: Map<string, string>,
): Set<number> {
  const inside = new Set<number>();
  const tags = [...prefixes]
    .filter(([, lib]) => lib === "sap.m")
    .map(([prefix]) => (prefix ? `${prefix}:Dialog` : "Dialog"));
  for (const tag of tags) {
    const open = new RegExp(`<${tag}(?=[\\s/>]|$)`);
    const close = new RegExp(`</${tag}\\s*>`);
    let depth = 0;
    lines.forEach((line, index) => {
      if (open.test(line)) depth++;
      if (depth > 0) inside.add(index);
      if (close.test(line)) depth--;
    });
  }
  return inside;
}

function scanXml(filePath: string): Violation[] {
  const text = readFileSync(filePath, "utf8");
  const prefixes = readPrefixes(text);
  const lines = text.split(/\r?\n/);
  const dialogLines = readDialogLines(lines, prefixes);
  const violations: Violation[] = [];
  for (const { library, control, remedy } of BANNED) {
    const tags = [...prefixes]
      .filter(([, lib]) => lib === library)
      .map(([prefix]) => (prefix ? `${prefix}:${control}` : control));
    for (const tag of tags) {
      const regex = new RegExp(`<${tag}(?=[\\s/>]|$)`);
      lines.forEach((line, index) => {
        const allowed = DIALOG_EXEMPT.has(remedy) && dialogLines.has(index);
        if (regex.test(line) && !allowed) {
          violations.push({
            filePath: relative(ROOT_DIR, filePath),
            line: index + 1,
            control: `${library}.${control}`,
            remedy,
          });
        }
      });
    }
  }
  return violations;
}

/**
 * FE renders these controls inside its building blocks, so code that walks an
 * FE page may name their types; a type-only import can never create one.
 */
const TYPE_IMPORT = /^\s*import\s+type\s/;

function scanTs(filePath: string): Violation[] {
  const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
  const violations: Violation[] = [];
  for (const { library, control, remedy } of BANNED) {
    const module = `${library.replace(/\./g, "/")}/${control}`;
    const regex = new RegExp(`["']${module}["']`);
    lines.forEach((line, index) => {
      if (regex.test(line) && !TYPE_IMPORT.test(line)) {
        violations.push({
          filePath: relative(ROOT_DIR, filePath),
          line: index + 1,
          control: `${library}.${control}`,
          remedy,
        });
      }
    });
  }
  return violations;
}

function main(): void {
  const xmlFiles = SOURCE_DIRS.flatMap(dir => collectFiles(dir, [".xml"]));
  const tsFiles = SOURCE_DIRS.flatMap(dir => collectFiles(dir, [".ts"])).filter(
    file => !TEST_SEGMENT.test(file),
  );
  const violations = [...xmlFiles.flatMap(scanXml), ...tsFiles.flatMap(scanTs)];

  reportViolations(
    `Scanning ${xmlFiles.length} UI5 view(s) and ${tsFiles.length} TS file(s) for banned controls...`,
    "No banned controls found.",
    violations.map(
      violation =>
        `${violation.filePath}:${violation.line}  ${violation.control}  →  ${violation.remedy}`,
    ),
    `\nFound ${violations.length} banned control(s).`,
  );
}

main();
