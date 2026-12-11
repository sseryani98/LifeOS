import { REFERENCE } from "../shared/constants.js";

import { CRITICALITY } from "./constants.js";
import type { StageFactRow } from "./types.js";

/** Scalar display values the tracker's reads and writes share: colours and references. */
export class DisplayValues {
  /**
   * Reads one code's colour from its domain's map.
   * @param byCode The domain's criticality per code.
   * @param code The code, null when there is nothing to colour.
   * @returns The criticality, neutral for an unmapped code, null for no code.
   */
  static toCriticality(
    byCode: Record<string, number>,
    code: unknown,
  ): number | null {
    if (code === null || code === undefined) return null;
    return byCode[String(code)] ?? CRITICALITY.NONE;
  }

  /**
   * Builds the target a stage's events are filed under.
   * @param stage The stage.
   * @returns The `{workspace}/{story}#{stage}` target.
   */
  static toStageTarget(
    stage: Pick<StageFactRow, "workspaceSlug" | "storyId" | "step_code">,
  ): string {
    return `${DisplayValues.toStoryReference(stage)}${REFERENCE.STAGE_SEPARATOR}${stage.step_code}`;
  }

  /**
   * Builds the workspace-qualified reference of a stage's story.
   * @param stage The stage.
   * @returns The `{workspace}/{story}` reference.
   */
  static toStoryReference(
    stage: Pick<StageFactRow, "workspaceSlug" | "storyId">,
  ): string {
    return `${stage.workspaceSlug}${REFERENCE.STORY_SEPARATOR}${stage.storyId}`;
  }
}
