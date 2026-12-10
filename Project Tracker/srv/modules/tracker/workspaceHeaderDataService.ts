import { CODES, ENTITIES } from "../shared/constants.js";

import { HEADER_FORM } from "./constants.js";
import type {
  CurrentInitiativeRow,
  GateRunRow,
  OpenStageRow,
} from "./types.js";

/** Every query the workspace header's sections and its form issue. No logic lives here. */
export class WorkspaceHeaderDataService {
  /**
   * Writes one Activity row.
   * @param row The Activity columns to write.
   * @returns Resolves once the row is written.
   */
  async insertActivity(row: Record<string, unknown>): Promise<void> {
    await INSERT.into(ENTITIES.ACTIVITY).entries(row);
  }

  /**
   * Reads the Active sprint at the highest position — the newest one, since
   * planning places a sprint above every existing one.
   * @param workspaceId The workspace wanted.
   * @returns The sprint, or undefined when none is Active.
   */
  async readCurrentInitiative(
    workspaceId: string,
  ): Promise<CurrentInitiativeRow | undefined> {
    const rows = (await SELECT.from(ENTITIES.INITIATIVE)
      .columns("ID", "name", "status_code", "statusCriticality")
      .where({
        workspace_ID: workspaceId,
        status_code: CODES.INITIATIVE_STATUS.ACTIVE,
      })
      .orderBy("position desc")
      .limit(1)) as CurrentInitiativeRow[];
    return rows[0];
  }

  /**
   * Reads the stored facts a completion is judged against.
   * @param initiativeId The sprint being completed.
   * @returns Its status, name and workspace, or undefined when no row exists.
   */
  async readInitiativeForCompletion(
    initiativeId: string,
  ): Promise<
    | { status_code: string; name: string; workspaceId: string; slug: string }
    | undefined
  > {
    const rows = (await SELECT.from(ENTITIES.INITIATIVE)
      .columns(
        "status_code",
        "name",
        "workspace_ID as workspaceId",
        "workspace.slug as slug",
      )
      .where({ ID: initiativeId })) as {
      status_code: string;
      name: string;
      workspaceId: string;
      slug: string;
    }[];
    return rows[0];
  }

  /**
   * Reads the time of a workspace's most recent focus change.
   * @param workspaceId The workspace wanted.
   * @returns The change's time, or undefined when the focus never changed.
   */
  async readLatestFocusChangeAt(
    workspaceId: string,
  ): Promise<string | undefined> {
    const rows = (await SELECT.from(ENTITIES.ACTIVITY)
      .columns("occurredAt")
      .where({
        workspace_ID: workspaceId,
        kind_code: HEADER_FORM.KIND.FOCUS_CHANGE,
      })
      .orderBy("occurredAt desc")
      .limit(1)) as { occurredAt: string }[];
    return rows[0]?.occurredAt;
  }

  /**
   * Reads a workspace's most recent run by execution, with the sprint it
   * describes reached either way a run links: through its stage's story, or
   * directly.
   * @param workspaceId The workspace wanted.
   * @returns The run, or undefined when the workspace holds none.
   */
  async readLatestGateRun(
    workspaceId: string,
  ): Promise<GateRunRow | undefined> {
    const rows = (await SELECT.from(ENTITIES.TEST_RUN)
      .columns(
        "total",
        "passed",
        "failed",
        "linesPct",
        "branchesPct",
        "executedAt",
        "initiative.name as initiativeName",
        "task.milestone.initiative.name as taskInitiativeName",
      )
      .where({ workspace_ID: workspaceId })
      .orderBy("executedAt desc", "createdAt desc")
      .limit(1)) as GateRunRow[];
    return rows[0];
  }

  /**
   * Reads every stage of a sprint that is not Complete, with its story.
   * @param initiativeId The sprint wanted.
   * @returns One row per open stage.
   */
  async readOpenStages(initiativeId: string): Promise<OpenStageRow[]> {
    return (await SELECT.from(ENTITIES.TASK)
      .columns(
        "milestone.storyId as storyId",
        "milestone.initiative.workspace.slug as workspaceSlug",
      )
      .where({
        "milestone.initiative_ID": initiativeId,
        status_code: { "!=": CODES.TASK_STATUS.COMPLETE },
      })) as OpenStageRow[];
  }

  /**
   * Records a sprint's completion and the git facts it landed with.
   * @param initiativeId The sprint.
   * @param mergeCommit The merge commit.
   * @param tag The tag.
   * @returns Resolves once the row is written.
   */
  async updateInitiativeCompletion(
    initiativeId: string,
    mergeCommit: string,
    tag: string,
  ): Promise<void> {
    await UPDATE(ENTITIES.INITIATIVE)
      .set({
        status_code: CODES.INITIATIVE_STATUS.COMPLETE,
        mergeCommit,
        tag,
      })
      .where({ ID: initiativeId });
  }

  /**
   * Stores a workspace's focus; null clears it.
   * @param workspaceId The workspace.
   * @param currentFocus The new focus.
   * @returns Resolves once the row is written.
   */
  async updateWorkspaceFocus(
    workspaceId: string,
    currentFocus: string | null,
  ): Promise<void> {
    await UPDATE(ENTITIES.WORKSPACE)
      .set({ currentFocus })
      .where({ ID: workspaceId });
  }

  /**
   * Reads what a form write needs of its workspace: the slug its Activity rows
   * target, and the focus a resend is compared against.
   * @param workspaceId The workspace.
   * @returns The slug and focus, or undefined when no row exists.
   */
  async readWorkspaceTarget(
    workspaceId: string,
  ): Promise<{ slug: string; currentFocus: string | null } | undefined> {
    const rows = (await SELECT.from(ENTITIES.WORKSPACE)
      .columns("slug", "currentFocus")
      .where({ ID: workspaceId })) as {
      slug: string;
      currentFocus: string | null;
    }[];
    return rows[0];
  }
}
