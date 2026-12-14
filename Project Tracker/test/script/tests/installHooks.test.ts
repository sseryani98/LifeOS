import {
  BACKUP_STATUS_HOOK,
  GUARD_HOOK,
  GUARD_MATCHER,
  LINT_ON_EDIT_HOOK,
  LINT_ON_EDIT_MATCHER,
  SEEDED_SETTINGS,
  UNRELATED_ENTRY,
} from "../data/approvalsGuard.js";
import {
  type SettingsSnapshot,
  entriesRunning,
  freshSettingsPath,
  readSettings,
  removeFreshSettings,
  resolvesHookScript,
  restoreDefaultSettings,
  runInstaller,
  seedSettingsFile,
  snapshotDefaultSettings,
} from "../support/hookHarness.js";

describe("installHooks", () => {
  let defaultSettings: SettingsSnapshot;

  beforeEach(() => {
    defaultSettings = snapshotDefaultSettings();
  });

  afterEach(() => {
    restoreDefaultSettings(defaultSettings);
  });

  /** The settings file is gitignored, so the installer is the only way a clone gets the guard; a second run must not stack copies. */
  it("registers the guard and the per-edit linter once each, however often it runs", () => {
    const path = seedSettingsFile(SEEDED_SETTINGS);

    const first = runInstaller(path);
    const second = runInstaller(path);
    const settings = readSettings(path);
    const guards = entriesRunning(settings, "PreToolUse", GUARD_HOOK);
    const linters = entriesRunning(settings, "PostToolUse", LINT_ON_EDIT_HOOK);

    expect([first.status, second.status]).toEqual([0, 0]);
    expect(guards).toHaveLength(1);
    expect(guards[0].matcher).toBe(GUARD_MATCHER);
    expect(linters).toHaveLength(1);
    expect(linters[0].matcher).toBe(LINT_ON_EDIT_MATCHER);
    expect(resolvesHookScript(guards[0].hooks?.[0]?.command)).toBe(true);
    expect(resolvesHookScript(linters[0].hooks?.[0]?.command)).toBe(true);
  });

  /** A backup that stopped running is only noticed through this hook; unregistered, a dead backup stays silent until data is lost. */
  it("registers the backup status check at session start once, however often it runs", () => {
    const path = seedSettingsFile(SEEDED_SETTINGS);

    runInstaller(path);
    runInstaller(path);
    const checks = entriesRunning(readSettings(path), "SessionStart", BACKUP_STATUS_HOOK);

    expect(checks).toHaveLength(1);
    expect(resolvesHookScript(checks[0].hooks?.[0]?.command)).toBe(true);
  });

  /** A fresh clone has no settings file or folder; an installer that assumes one crashes before the guard is ever registered. */
  it("creates the settings file and its folder when neither exists yet", () => {
    const path = freshSettingsPath();

    try {
      const run = runInstaller(path);
      const settings = readSettings(path);
      const guards = entriesRunning(settings, "PreToolUse", GUARD_HOOK);
      const linters = entriesRunning(settings, "PostToolUse", LINT_ON_EDIT_HOOK);

      expect(run.status).toBe(0);
      expect(guards).toHaveLength(1);
      expect(guards[0].matcher).toBe(GUARD_MATCHER);
      expect(linters).toHaveLength(1);
    } finally {
      removeFreshSettings(path);
    }
  });

  /** The file also holds hooks and permissions the developer set by hand; replacing them would silently drop their setup. */
  it("keeps every entry and setting it does not own", () => {
    const path = seedSettingsFile(SEEDED_SETTINGS);

    runInstaller(path);
    runInstaller(path);
    const settings = readSettings(path);

    expect(settings.hooks?.PreToolUse).toContainEqual(UNRELATED_ENTRY);
    expect(settings.hooks?.PreToolUse).toHaveLength(2);
    expect(settings.permissions).toEqual(SEEDED_SETTINGS.permissions);
  });

  /** A path argument exists so a run can target another file; writing the developer's real settings as well defeats it. */
  it("leaves the default settings file untouched when given a path", () => {
    const path = seedSettingsFile(SEEDED_SETTINGS);

    runInstaller(path);
    const after = snapshotDefaultSettings();

    expect(after).toEqual(defaultSettings);
  });
});
