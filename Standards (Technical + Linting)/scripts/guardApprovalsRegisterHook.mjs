// PreToolUse hook: a banned-control approval is Sandro's ruling, never an agent's, so any Write,
// Edit, Bash or PowerShell command touching a module's approvals register stops and asks him first. It guards
// agent edits only; it is not a file-system lock.
import { readFileSync } from "node:fs";

const REGISTER_NAME = "BANNED_CONTROL_APPROVALS.json";
const FILE_TOOLS = new Set(["Write", "Edit"]);
const SHELL_TOOLS = new Set(["Bash", "PowerShell"]);

const ASK = {
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "ask",
    permissionDecisionReason:
      `${REGISTER_NAME} holds banned-control approvals; adding or changing one needs Sandro's approval. ` +
      "Stop and ask him rather than editing the register on your own initiative.",
  },
};

// Claude Code reports Windows paths with either separator, so the base name is split on both.
const baseName = filePath => String(filePath).split(/[\\/]/).pop();

// NTFS opens the register under any casing, so a differently-cased name replaces the same file.
const REGISTER_KEY = REGISTER_NAME.toLowerCase();

const touchesRegister = event => {
  const input = event?.tool_input ?? {};
  if (FILE_TOOLS.has(event?.tool_name)) return baseName(input.file_path ?? "").toLowerCase() === REGISTER_KEY;
  if (SHELL_TOOLS.has(event?.tool_name)) return String(input.command ?? "").toLowerCase().includes(REGISTER_KEY);
  return false;
};

// A broken guard must not block unrelated edits: unreadable or malformed stdin lets the call through.
const readEvent = () => {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return null;
  }
};

if (touchesRegister(readEvent())) process.stdout.write(`${JSON.stringify(ASK)}\n`);
