import { readFileSync } from "fs";
import { join, relative } from "path";

import { applyApprovalsRegister, type BannedFinding } from "./lib/bannedControlApprovals.js";
import { collectFiles } from "./lib/lintWalk.js";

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

const BANNED_BY_NAME = new Map(BANNED.map(entry => [`${entry.library}.${entry.control}`, entry]));

/**
 * A custom dialog may hand-build every control, as Sandro ruled: its linked fields
 * and entry rows have no macro to fall back on, in any module.
 */
const DIALOG = "sap.m.Dialog";

/**
 * An input in a custom column keeps one-click editing that macros:Field would
 * cost, as Sandro ruled; display controls lose nothing as annotations, so they stay banned.
 */
const CUSTOM_COLUMN = "sap.fe.macros.table.Column";
const CUSTOM_COLUMN_INPUTS = new Set([
  "sap.m.Switch",
  "sap.m.ComboBox",
  "sap.m.Select",
  "sap.m.Input",
  "sap.m.CheckBox",
]);

/**
 * A test page object may name a banned type to reach rows; only app source is held
 * to the ban.
 */
const TEST_SEGMENT = /[\\/]test[\\/]/;

/**
 * Comments, processing instructions and CDATA first, so a commented-out control
 * is never reported; then an open, close or self-closing tag whose attribute
 * values may hold `>` inside expression bindings.
 */
const XML_TOKEN =
  /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<(\/?)([\w.-]+(?::[\w.-]+)?)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;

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

/** Resolves a tag's name to its qualified control name, or null when its prefix is unbound. */
function qualifyTag(tag: string, prefixes: Map<string, string>): string | null {
  const colon = tag.indexOf(":");
  const prefix = colon === -1 ? "" : tag.slice(0, colon);
  const library = prefixes.get(prefix);
  return library === undefined ? null : `${library}.${tag.slice(colon + 1)}`;
}

/** Whether a carve-out lets a banned control stand where the open elements place it. */
function isCarvedOut(control: string, ancestors: Array<string | null>): boolean {
  if (ancestors.includes(DIALOG)) return true;
  return ancestors.includes(CUSTOM_COLUMN) && CUSTOM_COLUMN_INPUTS.has(control);
}

function scanXml(filePath: string): BannedFinding[] {
  const text = readFileSync(filePath, "utf8");
  const prefixes = readPrefixes(text);
  const open: Array<{ tag: string; control: string | null }> = [];
  const findings: BannedFinding[] = [];
  let line = 1;
  let counted = 0;
  for (const match of text.matchAll(XML_TOKEN)) {
    const [, closing, tag, , selfClosing] = match;
    if (tag === undefined) continue;
    for (let index = counted; index < match.index; index++) {
      if (text[index] === "\n") line++;
    }
    counted = match.index;
    if (closing) {
      const position = open.map(element => element.tag).lastIndexOf(tag);
      if (position !== -1) open.length = position;
      continue;
    }
    const control = qualifyTag(tag, prefixes);
    const banned = control === null ? undefined : BANNED_BY_NAME.get(control);
    const ancestors = open.map(element => element.control);
    if (control !== null && banned && !isCarvedOut(control, ancestors)) {
      findings.push({ filePath: relative(ROOT_DIR, filePath), line, control, remedy: banned.remedy });
    }
    if (!selfClosing) open.push({ tag, control });
  }
  return findings;
}

/**
 * A type-only import can never create a control, so code that walks a page may
 * name one.
 */
const TYPE_IMPORT = /^\s*import\s+type\s/;

function scanTs(filePath: string): BannedFinding[] {
  const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
  const violations: BannedFinding[] = [];
  for (const { library, control, remedy } of BANNED) {
    const importPath = `${library.replace(/\./g, "/")}/${control}`;
    const regex = new RegExp(`["']${importPath}["']`);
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

/**
 * Prints the scan, then every finding, register problem and stale approval.
 * The approval summary prints on success and failure alike, so an approval
 * is never silent.
 */
function main(): void {
  const xmlFiles = SOURCE_DIRS.flatMap(dir => collectFiles(dir, [".xml"]));
  const tsFiles = SOURCE_DIRS.flatMap(dir => collectFiles(dir, [".ts"])).filter(
    file => !TEST_SEGMENT.test(file),
  );
  const scanned = [...xmlFiles.flatMap(scanXml), ...tsFiles.flatMap(scanTs)];
  const outcome = applyApprovalsRegister(ROOT_DIR, scanned);
  const findingLines = outcome.findings.map(
    finding => `${finding.filePath}:${finding.line}  ${finding.control}  →  ${finding.remedy}`,
  );
  const failures = [...findingLines, ...outcome.problemLines, ...outcome.staleLines];

  console.log(
    `Scanning ${xmlFiles.length} UI5 view(s) and ${tsFiles.length} TS file(s) for banned controls...`,
  );
  if (failures.length === 0) {
    console.log(outcome.summaryLine ? "No unapproved banned controls found." : "No banned controls found.");
    if (outcome.summaryLine) console.log(outcome.summaryLine);
    process.exit(0);
  }

  console.log();
  for (const failure of failures) console.log(failure);
  if (outcome.summaryLine) console.log(outcome.summaryLine);
  console.log(
    `\nFound ${outcome.findings.length} banned control(s), ` +
      `${outcome.problemLines.length} register problem(s) and ${outcome.staleLines.length} stale register line(s).`,
  );
  process.exit(1);
}

main();
