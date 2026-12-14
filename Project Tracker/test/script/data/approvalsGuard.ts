import { REGISTER_FILE_NAME, REGISTER_PATH } from "./bannedControlsRegister.js";

/** The guard hook, by file name under the shared scripts folder. */
export const GUARD_HOOK = "guardApprovalsRegisterHook.mjs";

/** The per-edit linter hook the installer already registers. */
export const LINT_ON_EDIT_HOOK = "lintOnEditHook.mjs";

/** The start-up hook that reports a stale or failed backup. */
export const BACKUP_STATUS_HOOK = "checkBackupStatusHook.mjs";

/** The installer under test, by file name under the shared scripts folder. */
export const HOOK_INSTALLER = "installHooks.mjs";

/** The matcher the guard must be registered under, so it sees writes, edits and both shell tools. */
export const GUARD_MATCHER = "Write|Edit|Bash|PowerShell";

/** The matcher the per-edit linter hook keeps. */
export const LINT_ON_EDIT_MATCHER = "Write|Edit";

/** A register path under the other module, as Claude Code reports a Write on it. */
const REGISTER_FORWARD_PATH = `C:/repo/Financial Planner/${REGISTER_PATH.join("/")}`;

/** A register path under this module with Windows separators, as an Edit on this machine reports it. */
const REGISTER_BACKSLASH_PATH = `C:\\repo\\Project Tracker\\${REGISTER_PATH.join("\\")}`;

/** The register as a shell command names it from the module folder. */
const REGISTER_RELATIVE_PATH = REGISTER_PATH.join("/");

/** The register's folder and name under another case, which NTFS opens as the same file the linter reads. */
const REGISTER_LOWERCASE_RELATIVE_PATH = `${REGISTER_PATH[0]}/${REGISTER_FILE_NAME.toLowerCase()}`;

/** The register under another case, as a Write on it reports the path. */
const REGISTER_LOWERCASE_PATH = `C:/repo/Project Tracker/${REGISTER_LOWERCASE_RELATIVE_PATH}`;

/** Hook events that touch the register, each of which must ask Sandro first. */
export const REGISTER_EVENTS = [
  {
    CASE: "a Write to the register",
    STDIN: JSON.stringify({
      tool_name: "Write",
      tool_input: { file_path: REGISTER_FORWARD_PATH },
    }),
  },
  {
    CASE: "an Edit to the register",
    STDIN: JSON.stringify({
      tool_name: "Edit",
      tool_input: { file_path: REGISTER_BACKSLASH_PATH },
    }),
  },
  {
    CASE: "a Bash command naming the register",
    STDIN: JSON.stringify({
      tool_name: "Bash",
      tool_input: { command: `echo '{}' > ${REGISTER_RELATIVE_PATH}` },
    }),
  },
  {
    CASE: "a PowerShell command naming the register",
    STDIN: JSON.stringify({
      tool_name: "PowerShell",
      tool_input: {
        command: `Set-Content -Path ${REGISTER_RELATIVE_PATH} -Value '{}'`,
      },
    }),
  },
  {
    CASE: "a Write to the register under a different case",
    STDIN: JSON.stringify({
      tool_name: "Write",
      tool_input: { file_path: REGISTER_LOWERCASE_PATH },
    }),
  },
  {
    CASE: "a Bash command naming the register under a different case",
    STDIN: JSON.stringify({
      tool_name: "Bash",
      tool_input: {
        command: `echo '{}' > ${REGISTER_LOWERCASE_RELATIVE_PATH}`,
      },
    }),
  },
] as const;

/** Hook events the guard must let through without a word. */
export const UNRELATED_EVENTS = [
  {
    CASE: "a Write to another file",
    STDIN: JSON.stringify({
      tool_name: "Write",
      tool_input: {
        file_path: "C:/repo/Project Tracker/design/DECISIONS_LOG.md",
      },
    }),
  },
  {
    CASE: "a Write to a file whose name only starts with the register's",
    STDIN: JSON.stringify({
      tool_name: "Write",
      tool_input: { file_path: `${REGISTER_FORWARD_PATH}.bak` },
    }),
  },
  {
    CASE: "a Bash command not naming the register",
    STDIN: JSON.stringify({
      tool_name: "Bash",
      tool_input: { command: "npm run lint" },
    }),
  },
  {
    CASE: "a PowerShell command not naming the register",
    STDIN: JSON.stringify({
      tool_name: "PowerShell",
      tool_input: { command: "npm run lint" },
    }),
  },
  {
    CASE: "a Read of the register",
    STDIN: JSON.stringify({
      tool_name: "Read",
      tool_input: { file_path: REGISTER_FORWARD_PATH },
    }),
  },
  { CASE: "empty stdin", STDIN: "" },
  { CASE: "stdin that is not JSON", STDIN: "{ tool_name: Write" },
] as const;

/** A settings file already holding someone else's hooks and settings, which the installer must keep. */
export const SEEDED_SETTINGS = {
  permissions: { allow: ["Bash(npm test)"] },
  hooks: {
    PreToolUse: [
      {
        matcher: "Bash",
        hooks: [{ type: "command", command: "node other-guard.mjs" }],
      },
    ],
  },
} as const;

/** The unrelated entry the seeded settings hold. */
export const UNRELATED_ENTRY = SEEDED_SETTINGS.hooks.PreToolUse[0];

/** Prefix of the throwaway directory each installer run writes its settings into. */
export const SETTINGS_TMP_PREFIX = "lifeos-hook-settings-";
