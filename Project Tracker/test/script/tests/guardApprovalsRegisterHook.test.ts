import { GUARD_HOOK, REGISTER_EVENTS, UNRELATED_EVENTS } from "../data/approvalsGuard.js";
import { parseHookOutput, runSharedScript } from "../support/hookHarness.js";

describe("the approvals-register guard hook", () => {
  /** An agent must never add or edit an approval on its own; the hook is what stops the write until Sandro answers. */
  it.each(REGISTER_EVENTS)("asks Sandro before $CASE", event => {
    const run = runSharedScript(GUARD_HOOK, event.STDIN);

    expect(run.status).toBe(0);
    expect(parseHookOutput(run.stdout)).toEqual({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: expect.stringContaining("Sandro"),
      },
    });
  });

  /** The guard runs before every write, edit and command; anything it prints or refuses there blocks unrelated work. */
  it.each(UNRELATED_EVENTS)("stays silent and lets through $CASE", event => {
    const run = runSharedScript(GUARD_HOOK, event.STDIN);

    expect(run.status).toBe(0);
    expect(run.stdout).toBe("");
    expect(run.stderr).toBe("");
  });
});
