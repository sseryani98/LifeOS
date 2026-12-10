import { trackerServer } from "../../../shared/support/trackerHarness.js";
import { HEADER_ACTION, WARNINGS_HEADER } from "../data/workspaceHealth.js";
import { PATHS } from "../data/writePayloads.js";

import { postExpectingRejection, type RejectedWrite } from "./odataHarness.js";

/** One message a successful action carried beside its result. */
export interface ActionWarning {
  code: string;
  message: string;
  numericSeverity: number | undefined;
}

/** What a successful header action hands back to an assertion. */
export interface ActionOutcome {
  status: number;
  /** The action's return value; a collection return arrives as its array. */
  value: unknown;
  warnings: ActionWarning[];
}

/** The parameters the completion action takes; either may be left out. */
export interface CompletionInput {
  mergeCommit?: string | null;
  tag?: string | null;
}

/**
 * Builds the path of the focus action on one project view. Bound to the view,
 * not the Workspace, so the page's side effects can refresh its own context.
 * @param workspaceId The workspace, which is also the view's key.
 * @returns The action path.
 */
export const saveFocusPath = (workspaceId: string): string => {
  return `${PATHS.PROJECT_VIEW}(${workspaceId})/${HEADER_ACTION.SAVE_FOCUS}`;
};

/**
 * Builds the path of the narrative action on one project view.
 * @param workspaceId The workspace the entry is written against, the view's key.
 * @returns The action path.
 */
export const addNarrativeEntryPath = (workspaceId: string): string => {
  return `${PATHS.PROJECT_VIEW}(${workspaceId})/${HEADER_ACTION.ADD_NARRATIVE_ENTRY}`;
};

/**
 * Builds the path of the completion action on one sprint.
 * @param initiativeId The sprint to complete.
 * @returns The action path.
 */
export const completePath = (initiativeId: string): string => {
  return `${PATHS.INITIATIVES}(${initiativeId})/${HEADER_ACTION.COMPLETE}`;
};

/**
 * Saves the workspace's current focus, expecting it to be accepted.
 * @param workspaceId The workspace whose focus is set.
 * @param currentFocus The new focus; empty or null clears it.
 * @returns The status, result and warnings the action answered with.
 */
export const saveFocus = async (
  workspaceId: string,
  currentFocus: string | null,
): Promise<ActionOutcome> => {
  return _postAction(saveFocusPath(workspaceId), { currentFocus });
};

/**
 * Writes one narrative entry, expecting it to be accepted.
 * @param workspaceId The workspace the entry is written against.
 * @param kind The narrative kind code.
 * @param text The entry's text.
 * @returns The status, result and warnings the action answered with.
 */
export const addNarrativeEntry = async (
  workspaceId: string,
  kind: string,
  text: string,
): Promise<ActionOutcome> => {
  return _postAction(addNarrativeEntryPath(workspaceId), { kind, text });
};

/**
 * Completes a sprint, expecting it to be accepted.
 * @param initiativeId The sprint to complete.
 * @param facts The git facts sent; a key left out is not sent at all.
 * @returns The status, the stories it returned and the warnings it carried.
 */
export const completeInitiative = async (
  initiativeId: string,
  facts: CompletionInput,
): Promise<ActionOutcome> => {
  return _postAction(completePath(initiativeId), { ...facts });
};

/**
 * Saves the focus expecting a refusal.
 * @param workspaceId The workspace whose focus is set.
 * @param currentFocus The focus sent.
 * @returns The status and key the action refused under.
 */
export const saveFocusExpectingRejection = async (
  workspaceId: string,
  currentFocus: string | null,
): Promise<RejectedWrite> => {
  return postExpectingRejection(saveFocusPath(workspaceId), { currentFocus });
};

/**
 * Writes a narrative entry expecting a refusal.
 * @param workspaceId The workspace the entry is written against.
 * @param kind The narrative kind code sent.
 * @param text The text sent.
 * @returns The status and key the action refused under.
 */
export const addNarrativeEntryExpectingRejection = async (
  workspaceId: string,
  kind: string,
  text: string,
): Promise<RejectedWrite> => {
  return postExpectingRejection(addNarrativeEntryPath(workspaceId), { kind, text });
};

/**
 * Completes a sprint expecting a refusal.
 * @param initiativeId The sprint to complete.
 * @param facts The git facts sent.
 * @returns The status and key the action refused under.
 */
export const completeInitiativeExpectingRejection = async (
  initiativeId: string,
  facts: CompletionInput,
): Promise<RejectedWrite> => {
  return postExpectingRejection(completePath(initiativeId), { ...facts });
};

/**
 * Parses the warnings header. Absent means the action warned about nothing.
 * Shared with the sprint-planning actions, which carry their warning the same way.
 * @param header The raw header value.
 * @returns The warnings, in the order the action raised them.
 */
export const readActionWarnings = (header: string | undefined): ActionWarning[] => {
  if (!header) return [];
  const messages = JSON.parse(header) as {
    code?: string;
    message?: string;
    numericSeverity?: number;
  }[];
  return messages.map(message => ({
    code: message.code ?? "",
    message: message.message ?? "",
    numericSeverity: message.numericSeverity,
  }));
};

/**
 * Posts one action and unwraps the response: the return value, and the
 * warnings CAP carries in a response header rather than the body.
 * @param path The action path.
 * @param payload The action's parameters.
 * @returns The status, result and warnings.
 */
const _postAction = async (
  path: string,
  payload: Record<string, unknown>,
): Promise<ActionOutcome> => {
  const response = await trackerServer.POST(path, payload);
  const data = response.data as { value?: unknown } | string | undefined;
  return {
    status: response.status,
    value: typeof data === "object" && data !== null ? data.value : data,
    warnings: readActionWarnings(response.headers[WARNINGS_HEADER] as string | undefined),
  };
};
