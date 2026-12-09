import { readFileSync } from "fs";
import { basename, dirname, join, relative } from "path";

import { collectFiles, reportViolations } from "./lib/lintWalk.js";

const ROOT_DIR = process.cwd();

/**
 * A key named only by a test proves nothing renders it, so test trees never
 * count as a use.
 */
const TEST_SEGMENT = /[\\/]test[\\/]/;

/**
 * CAP reads its own message overrides (`ASSERT_MANDATORY`, …) by name, so an
 * all-caps key has no caller in our source and is never flagged.
 */
const FRAMEWORK_KEY = /^[A-Z][A-Z0-9_]*$/;

interface Bundle {
  file: string;
  sources: string[];
}

/**
 * Keys must be written out in full where they are used: a key assembled at
 * runtime (`"nav" + name`) is invisible here and reads as unused, which is
 * the point — a grep must be able to find every caller.
 * @param file Absolute path of a `.properties` bundle.
 * @returns Every key the bundle defines.
 */
function readKeys(file: string): string[] {
  return readFileSync(file, "utf8")
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith("#") && !line.startsWith("!"))
    .map(line => line.split(/\s*[=:]\s*/, 1)[0])
    .filter(key => key && !FRAMEWORK_KEY.test(key));
}

/**
 * A UI5 app's bundle is used only by that app: its views, controllers,
 * manifest, index page and annotation files. `webapp/i18n/` serves `app/<name>/`; an app with no
 * webapp/ (a shell) keeps `i18n/` at its own root.
 * @returns One bundle per UI5 app, scoped to its own folder.
 */
function collectUi5Bundles(): Bundle[] {
  return collectFiles(join(ROOT_DIR, "app"), ["i18n.properties"])
    .filter(file => !TEST_SEGMENT.test(file) && basename(dirname(file)) === "i18n")
    .map(file => {
      const owner = dirname(dirname(file));
      const appRoot = basename(owner) === "webapp" ? dirname(owner) : owner;
      return {
        file,
        sources: collectFiles(appRoot, [".ts", ".xml", ".json", ".html", ".cds"]),
      };
    });
}

/**
 * CDS labels are read by annotations; runtime messages by the service, the MCP
 * verb layer, and `@assert.*.message` annotations.
 * @returns The two CAP bundles, each scoped to the trees that read it.
 */
function collectCapBundles(): Bundle[] {
  const i18nDir = join(ROOT_DIR, "srv", "_i18n");
  const cdsSources = ["db", "srv", "app"].flatMap(dir =>
    collectFiles(join(ROOT_DIR, dir), [".cds"]),
  );
  const tsSources = ["srv", "mcp"].flatMap(dir =>
    collectFiles(join(ROOT_DIR, dir), [".ts"]),
  );
  return [
    { file: join(i18nDir, "i18n.properties"), sources: cdsSources },
    { file: join(i18nDir, "messages.properties"), sources: [...tsSources, ...cdsSources] },
  ].filter(bundle => collectFiles(i18nDir, [basename(bundle.file)]).length > 0);
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findUnusedKeys(bundle: Bundle): string[] {
  const corpus = bundle.sources
    .filter(file => !TEST_SEGMENT.test(file) && !file.endsWith(".properties"))
    .map(file => readFileSync(file, "utf8"))
    .join("\n");
  return readKeys(bundle.file).filter(
    key => !new RegExp(`(?<![\\w.-])${escapeRegex(key)}(?![\\w.-])`).test(corpus),
  );
}

function main(): void {
  const bundles = [...collectUi5Bundles(), ...collectCapBundles()];
  const violations = bundles.flatMap(bundle =>
    findUnusedKeys(bundle).map(
      key => `${relative(ROOT_DIR, bundle.file)}  ${key}  →  no source names it; delete it`,
    ),
  );

  reportViolations(
    `Scanning ${bundles.length} i18n bundle(s) for keys no source uses...`,
    "Every i18n key is used.",
    violations,
    `\nFound ${violations.length} unused i18n key(s). Delete them, or write the key out in full where it is used.`,
  );
}

main();
