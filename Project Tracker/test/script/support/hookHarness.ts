import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { HOOK_INSTALLER, SETTINGS_TMP_PREFIX } from "../data/approvalsGuard.js";

/** The repo root the shared scripts and the default settings file sit under. */
const REPO_ROOT = join(__dirname, "..", "..", "..", "..");

/** The shared scripts, run by path as Claude Code and a fresh clone run them. */
const SCRIPT_DIR = join(REPO_ROOT, "Standards (Technical + Linting)", "scripts");

/** The settings file the installer writes when given no path. */
const DEFAULT_SETTINGS = join(REPO_ROOT, ".claude", "settings.json");

/** What one script run left behind. */
export interface ScriptRun {
  status: number | null;
  stdout: string;
  stderr: string;
}

/** One registered hook entry, as an assertion reads it. */
export interface HookEntry {
  matcher?: string;
  hooks?: Array<{ type?: string; command?: string }>;
}

/** The settings file's shape, as an assertion reads it. */
export interface HookSettings {
  permissions?: unknown;
  hooks?: Record<string, HookEntry[]>;
}

/** The default settings file's state, so a run that wrongly writes it can be undone and caught. */
export interface SettingsSnapshot {
  text: string | null;
  modifiedAt: number | null;
}

/**
 * Runs a shared script as a real process with the given stdin.
 * @param script The script's file name.
 * @param stdin What the process reads.
 * @param args Its command-line arguments.
 * @returns Exit status and both streams.
 */
export const runSharedScript = (
  script: string,
  stdin: string,
  args: readonly string[] = [],
): ScriptRun => {
  const run = spawnSync(process.execPath, [join(SCRIPT_DIR, script), ...args], {
    input: stdin,
    encoding: "utf8",
    cwd: REPO_ROOT,
  });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
};

/**
 * Parses what a hook printed as one JSON document.
 * @param stdout The hook's stdout.
 * @returns The parsed object.
 */
export const parseHookOutput = (stdout: string): unknown => {
  return JSON.parse(stdout.trim());
};

/**
 * Makes a throwaway settings file holding the given content.
 * @param settings What the file starts with.
 * @returns The file's path.
 */
export const seedSettingsFile = (settings: unknown): string => {
  const path = join(mkdtempSync(join(tmpdir(), SETTINGS_TMP_PREFIX)), "settings.json");
  writeFileSync(path, `${JSON.stringify(settings, null, 2)}\n`, "utf8");
  return path;
};

/**
 * Picks a settings path inside a folder that does not exist yet, as on a fresh clone.
 * @returns The file's path; neither it nor its parent folder is created.
 */
export const freshSettingsPath = (): string => {
  return join(mkdtempSync(join(tmpdir(), SETTINGS_TMP_PREFIX)), "nested", "settings.json");
};

/**
 * Removes the throwaway folder a fresh settings path was made under.
 * @param settingsPath The path freshSettingsPath returned.
 */
export const removeFreshSettings = (settingsPath: string): void => {
  rmSync(dirname(dirname(settingsPath)), { recursive: true, force: true });
};

/**
 * Runs the hook installer against a settings file.
 * @param settingsPath The file it is pointed at.
 * @returns Exit status and both streams.
 */
export const runInstaller = (settingsPath: string): ScriptRun => {
  return runSharedScript(HOOK_INSTALLER, "", [settingsPath]);
};

/**
 * Reads a settings file back.
 * @param path The file.
 * @returns The parsed settings.
 */
export const readSettings = (path: string): HookSettings => {
  return JSON.parse(readFileSync(path, "utf8")) as HookSettings;
};

/**
 * Picks the entries under one event whose command runs the given script.
 * @param settings The settings.
 * @param event The hook event.
 * @param script The script's file name.
 * @returns The matching entries.
 */
export const entriesRunning = (
  settings: HookSettings,
  event: string,
  script: string,
): HookEntry[] => {
  return (settings.hooks?.[event] ?? []).filter(entry =>
    (entry.hooks ?? []).some(hook => String(hook.command).includes(script)),
  );
};

/**
 * Tells whether a registered hook command runs a script that exists, resolved
 * from the repo root, the project directory Claude Code runs a hook from.
 * @param command The registered command.
 * @returns Whether its quoted script path is a file on disk.
 */
export const resolvesHookScript = (command: string | undefined): boolean => {
  const quoted = /"([^"]+)"/.exec(String(command));
  return quoted !== null && existsSync(resolve(REPO_ROOT, quoted[1]));
};

/**
 * Records the default settings file, so a run that ignores its argument can be
 * detected and the developer's real settings restored.
 * @returns The file's text and modification time, or nulls when absent.
 */
export const snapshotDefaultSettings = (): SettingsSnapshot => {
  if (!existsSync(DEFAULT_SETTINGS)) return { text: null, modifiedAt: null };
  return {
    text: readFileSync(DEFAULT_SETTINGS, "utf8"),
    modifiedAt: statSync(DEFAULT_SETTINGS).mtimeMs,
  };
};

/**
 * Puts the default settings file back as the snapshot found it.
 * @param snapshot The recorded state.
 */
export const restoreDefaultSettings = (snapshot: SettingsSnapshot): void => {
  if (snapshot.text !== null) writeFileSync(DEFAULT_SETTINGS, snapshot.text, "utf8");
  else rmSync(DEFAULT_SETTINGS, { force: true });
};
